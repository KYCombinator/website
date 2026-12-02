// Runs only after the authorized production deployment, with its existing session
// signing key. No login emails are sent and no credentials or nominations logged.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const jwt = require('jsonwebtoken');
const base = 'https://kycombinator.com';
const secret = process.env.ADMIN_JWT_SECRET;
assert(secret, 'Production verification requires the configured session key');
const marker = `LOUIES_DEPLOYMENT_TEST_${randomUUID()}`;
const token = role => jwt.sign({ email: 'deployment-check@kycombinator.com', role }, secret, { expiresIn: '5m' });
const adminHeaders = { Cookie: `kyx_session=${token('admin')}` };
async function adminRecords() {
  const response = await fetch(`${base}/api/admin/louies`, { headers: adminHeaders, cache: 'no-store' });
  assert.equal(response.status, 200, 'Authorized administrator retrieval');
  return response.json();
}
(async () => {
  let attempted = false;
  try {
    const hub = await fetch(`${base}/events/louies/2026`);
    assert.equal(hub.status, 200, 'Louies hub loads');
    const hubHtml = await hub.text();
    const ballotPage = await fetch(`${base}/events/louies/2026/vote`);
    assert.equal(ballotPage.status, 200, 'Public ballot landing page loads');
    const ballotHtml = await ballotPage.text();
    const votingClosed = ballotHtml.includes('Voting is closed.');
    const winnersMode = hubHtml.includes('And the Louie goes to');
    const hubLabels = ['The LOUIES 2026.'];
    if (!votingClosed) hubLabels.push('Vote for the winners');
    if (!winnersMode) hubLabels.push('luma.com/blnxi67y');
    for (const label of hubLabels) assert(hubHtml.includes(label), `Hub shows ${label}`);
    const page = await fetch(`${base}/events/louies/2026/nominate`);
    assert.equal(page.status, 200, 'Nominations page loads');
    const html = await page.text();
    const nominationsClosed = html.includes('Nominations are closed.');
    if (nominationsClosed) {
      // Set before the POST so the finally sweep removes the marker record if prod ever accepts it.
      attempted = true;
      const closedNomination = await fetch(`${base}/api/louies/nominate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        name: marker, email: 'louies-test@example.invalid', website: '',
        nominations: [{ awardId: 'middle-out', nominee: `${marker}_closed`, organization: '', reason: '' }],
      }) });
      assert.equal(closedNomination.status, 403, 'Closed nominations reject submissions');
    } else {
      for (const label of ['The LOUIES 2026.', 'Comeback Kid', 'Bench Builder', 'Early Adopter', 'The Middle-Out', 'The Dinesh &amp; Gilfoyle', 'Most School Spirit', 'Submit nominations', 'Popularity Contest', 'Class President', 'The Kelly Kapoor Fashion Show at Lunch Award', 'Dan', 'Jack', 'Rachel']) assert(html.includes(label));
      for (const removed of ['The Drip-loma', 'Future Founders', 'Spouse of the Year', 'Exits in 2026', 'RIP Award', 'Best Community Operator']) assert(!html.includes(removed), 'Removed award is not offered');
      assert(html.includes('co-founder or early-stage employee'), 'Assistant award eligibility is clear');
      assert(html.includes('Bench Builder'), 'Bench Builder remains available');
      assert(html.includes('Why do they deserve this Louie? (optional)'), 'Reason is labeled optional');
      assert(html.includes('Nominees can be anyone in Kentucky’s startup community'), 'Community eligibility guidance is clear');
      assert(html.includes('A popularity contest for Louisville’s current favorite founder. Nominate the founder in Louisville who’s your favorite right now.'), 'Favorite Founder is a Louisville-specific popularity contest');
      assert(html.includes('Add another nominee') && html.includes('Skip any you like'));
    }
    const anonymous = await fetch(`${base}/api/admin/louies`);
    assert.equal(anonymous.status, 401);
    const member = await fetch(`${base}/api/admin/louies`, { headers: { Cookie: `kyx_session=${token('member')}` } });
    assert.equal(member.status, 401);
    if (votingClosed) {
      const closedVote = await fetch(`${base}/api/louies/vote`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
      });
      assert.equal(closedVote.status, 403, 'Closed voting rejects submissions');
    }
    else {
      assert(ballotHtml.includes('Submit ballot') && ballotHtml.includes('name="name"') && ballotHtml.includes('name="email"'), 'Public ballot renders required voter fields without sign-in');
      assert(!ballotHtml.includes('Sign in to vote'), 'No public sign-in gate');
    }
    const exportUrl = `${base}/api/admin/louies/ballots`;
    assert.equal((await fetch(exportUrl)).status, 401, 'Anonymous CSV access is rejected');
    assert.equal((await fetch(exportUrl, { headers: { Cookie: `kyx_session=${token('member')}` } })).status, 401, 'Member CSV access is rejected');
    const adminExport = await fetch(exportUrl, { headers: adminHeaders, cache: 'no-store' });
    assert.equal(adminExport.status, 200, 'Admin CSV exports successfully');
    assert.equal(adminExport.headers.get('cache-control'), 'private, no-store');
    assert((await adminExport.text()).startsWith('"Submitted at (UTC)","Name","Email","Duplicate email"'), 'CSV includes manual review columns');
    for (const suffix of ['ballot-preview', 'results']) {
      const url = `${base}/admin/louies/${suffix}`;
      assert.equal((await fetch(url, { redirect: 'manual' })).status, 307, 'Anonymous access is rejected');
      assert.equal((await fetch(url, { redirect: 'manual', headers: { Cookie: `kyx_session=${token('member')}` } })).status, 307, 'Member access is rejected');
      const adminView = await fetch(url, { headers: adminHeaders, cache: 'no-store' });
      assert.equal(adminView.status, 200, 'Admin voting view loads');
      const rendered = await adminView.text();
      assert(rendered.includes(suffix === 'results' ? 'Louies voting results.' : 'No votes are recorded.'));
      if (suffix === 'results') assert(!rendered.includes('Voting totals are temporarily unavailable.'), 'Results storage can be queried');
    }
    const privatePage = await fetch(`${base}/admin/louies`, { redirect: 'manual' });
    assert.equal(privatePage.status, 307);
    // Authorized administrator retrieval works whether or not nominations are open.
    const initial = await adminRecords();
    if (nominationsClosed) {
      assert(!initial.some(r => r.name === marker), 'Closed nominations stored nothing');
      console.log('PASS: live hub, closed nominations rejected, ballot, admin API and pages, anonymous/member denial (submission flow skipped)');
      return;
    }
    // Confirm cleanup works before creating test data.
    const probe = randomUUID();
    assert(!initial.some(r => r.id === probe));
    const cleanupProbe = await fetch(`${base}/api/admin/louies?id=${probe}`, { method: 'DELETE', headers: adminHeaders });
    assert.equal(cleanupProbe.status, 204);
    const invalid = await fetch(`${base}/api/louies/nominate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(invalid.status, 400);
    attempted = true;
    for (const favoriteKyxLead of ['Rachel', undefined]) {
    const submit = await fetch(`${base}/api/louies/nominate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      name: marker, favoriteKyxLead, email: 'louies-test@example.invalid', website: '',
      nominations: ['middle-out', 'middle-out', 'dinesh-gilfoyle', 'most-school-spirit', 'drip-loma'].map((awardId, index) => ({ awardId, nominee: `${marker}_${index}`, ...(favoriteKyxLead ? { organization: 'Automated deployment verification — remove', reason: 'Temporary test to verify persistence and administrator retrieval. Not a real nomination.' } : {}) })),
    }) });
    assert.equal(submit.status, 200);
    const receipt = await submit.json();
    assert.equal(receipt.ok, true);
    const saved = (await adminRecords()).find(r => r.id === receipt.id && r.name === marker);
    assert(saved, 'Submission persists and is retrievable by administrator');
    assert.equal(saved.nominations[0].nominee, `${marker}_0`);
    assert.equal(saved.nominations[1].nominee, `${marker}_1`);
    if (!favoriteKyxLead) {
      assert.equal(saved.nominations[0].reason, '', 'Name-only nomination persists without reason');
      assert.equal(saved.nominations[0].organization, '', 'Name-only nomination persists without organization');
    }
    assert.deepEqual(saved.nominations.map(n => n.awardId), ['middle-out', 'middle-out', 'dinesh-gilfoyle', 'most-school-spirit', 'drip-loma']);
    assert.equal(saved.favoriteKyxLead, favoriteKyxLead, 'Optional lead vote persists correctly');
    const dashboard = await fetch(`${base}/admin/louies`, { headers: adminHeaders, cache: 'no-store' });
    assert.equal(dashboard.status, 200);
    const dashboardHtml = (await dashboard.text()).replace(/<!--[\s\S]*?-->/g, "");
    for (let index = 0; index < 5; index++) assert(dashboardHtml.includes(`${marker}_${index}`), 'Administrator dashboard displays every nominee');
    if (!favoriteKyxLead) assert(dashboardHtml.includes('No reason provided'), 'Admin supports name-only nominations');
    assert(dashboardHtml.includes(`Class President · Popularity Contest: ${favoriteKyxLead || 'No vote'}`), 'Administrator dashboard displays the vote');
    }
    console.log('PASS: live public form, input validation, persisted multiple and name-only nominations with and without lead vote, admin API and dashboard, anonymous/member denial');
  } finally {
    if (attempted) {
      // Locate by unique marker even if the submission response was lost.
      const tests = (await adminRecords()).filter(r => r.name === marker);
      for (const record of tests) {
        const response = await fetch(`${base}/api/admin/louies?id=${encodeURIComponent(record.id)}`, { method: 'DELETE', headers: adminHeaders });
        assert.equal(response.status, 204, `Cleanup failed for test record ${record.id}`);
      }
      assert(!(await adminRecords()).some(r => r.name === marker), 'Test record cleanup verified');
      console.log('PASS: temporary production test records removed');
    }
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
