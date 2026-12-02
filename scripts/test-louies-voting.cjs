const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const cache = new Map();
function load(file) {
  const filename = path.resolve(file);
  if (cache.has(filename)) return cache.get(filename);
  const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  const withExt = base => fs.existsSync(base + '.ts') ? base + '.ts' : base + '.tsx';
  const localRequire = name => name.startsWith('@/') ? load(withExt('src/' + name.slice(2))) : name.startsWith('.') ? load(withExt(path.resolve(path.dirname(filename), name))) : require(name);
  new Function('require', 'module', 'exports', source)(localRequire, module, module.exports);
  cache.set(filename, module.exports);
  return module.exports;
}
const { parseBallot, tallyBallots, votingOpen, ballotCategories, makeBallotDraft } = load('src/data/louiesBallot2026.ts');
if (!ballotCategories.length) assert.equal(votingOpen, false, 'An empty ballot cannot accept votes');
for (const c of ballotCategories) assert.equal(new Set(c.candidates.map(n => n.id)).size, c.candidates.length, 'Candidate IDs must be unique within an award');
for (const c of ballotCategories) assert(typeof c.description === 'string' && c.description.length > 0, 'Ballot categories carry award descriptions: ' + c.id);
const categories = [
  { id: 'bench', name: 'Bench', description: 'Bench description', candidates: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }] },
  { id: 'patron', name: 'Patron', description: 'Patron description', candidates: [{ id: 'c', name: 'C' }, { id: 'd', name: 'D' }] },
];
const a = { awardId: 'bench', candidateId: 'a' };
const b = { awardId: 'bench', candidateId: 'b' };
assert.deepEqual(parseBallot([a], categories), [a], 'Skipping other awards is allowed');
for (const bad of [null, {}, [], [null], [a, a], [a, b], [{ ...a, candidateId: 'c' }], [{ ...a, awardId: 'unknown' }]]) {
  assert.equal(parseBallot(bad, categories), null, 'Reject invalid or duplicate choices');
}
const tallies = tallyBallots([[a], [b], [a], [{ awardId: 'patron', candidateId: 'd' }]], categories);
assert.deepEqual(tallies.map(c => c.candidates.map(n => [n.id, n.votes])), [[['a', 2], ['b', 1]], [['d', 1], ['c', 0]]]);
const draft = makeBallotDraft([{ name: 'Submitted name', nominations: [
  { awardId: 'patron-saint', nominee: 'Example Patron' },
  { awardId: 'patron-saint', nominee: 'Example patron' },
  { awardId: 'highest-velocity', nominee: 'Example founder', organization: 'Example Company' },
  { awardId: 'favorite-founder', nominee: 'Me' },
]}]);
assert.equal(draft.categories.length, 3, 'Single-nominee awards are included in review');
assert.equal(draft.categories.find(c => c.id === 'patron-saint').candidates.length, 1);
assert.equal(draft.categories.find(c => c.id === 'highest-velocity').candidates[0].name, 'Example Company');
assert.equal(draft.needsReview, 1);
const React = require('react');
const render = require('react-dom/server').renderToStaticMarkup;
const Form = load('src/app/events/louies/2026/vote/BallotForm.tsx').default;
const markup = render(React.createElement(Form, { categories }));
assert(markup.includes('Submit ballot'), 'The ballot renders the submit button');
assert.equal((markup.match(/<select/g) || []).length, 0, 'Finalists are radio cards, not dropdowns');
for (const c of categories) {
  assert.equal((markup.match(new RegExp('<input[^>]+type="radio"[^>]+name="vote-' + c.id + '"', 'g')) || []).length, c.candidates.length, 'One radio per finalist for ' + c.id);
  for (const n of c.candidates) assert.match(markup, new RegExp('name="vote-' + c.id + '" value="' + n.id + '"'), 'Finalist rendered: ' + n.id);
  assert(markup.includes('>' + c.name + '</legend>'), 'Award name is the radio group legend');
  assert(markup.includes(c.description), 'Award description rendered');
}
assert.match(markup, /0 of 2 Louies decided/);
assert.match(markup, /<input[^>]+name="name"[^>]+required/);
assert.match(markup, /<input[^>]+name="email"[^>]+type="email"[^>]+required/);
const { parseLouiesVoter, louiesCsvCell } = load('src/lib/louiesVoters.ts');
assert.deepEqual(parseLouiesVoter({ name: '  Jane   Example ', email: ' Jane@Example.org ' }), { name: 'Jane Example', email: 'jane@example.org' });
for (const value of [null, {}, {name: 'Jane'}, {email: 'jane@example.org'}, {name: '   ', email: 'jane@example.org'}, {name: 'Jane', email: 'not-an-email'}, {name: 'Jane\nExample', email: 'jane@example.org'}]) assert.equal(parseLouiesVoter(value), null);
assert.equal(louiesCsvCell('=1+1'), "\"'=1+1\"");
assert.equal(louiesCsvCell('A,"B"'), '"A,""B"""');
assert(render(React.createElement(Form, { categories, preview: true })).includes('Try submitting'));
const Success = load('src/app/events/louies/2026/vote/BallotSuccess.tsx').default;
const success = render(React.createElement(Success, {}));
assert(success.includes('Your ballot is in.') && success.includes('Register for Dec 10') && success.includes('https://luma.com/blnxi67y') && success.includes('Tell a friend to vote'));
assert(render(React.createElement(Success, { preview: true })).includes('Preview complete. No vote was recorded.'));
async function checkRoutes() {
  function mockRoute(file, modules) {
    const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
    const module = { exports: {} };
    new Function('require', 'module', 'exports', js)(name => {
      assert(Object.hasOwn(modules, name), 'Unexpected module: ' + name);
      return modules[name];
    }, module, module.exports);
    return module.exports;
  }
  const stored = [];
  const data = { ballotCategories: categories, parseBallot, votingOpen: true };
  const voters = { parseLouiesVoter, louiesCsvCell };
  const { POST } = mockRoute('src/app/api/louies/vote/route.ts', {
    'next/server': { NextResponse: Response },
    '@/data/louiesBallot2026': data,
    '@/lib/louiesVoters': voters,
    '@/lib/gallery': { galleryConfigured: () => true, createLouiesBallot: async (voter, choices) => stored.push({ ...voter, choices, createdAt: '2026-11-30T00:00:00.000Z' }) },
  });
  const request = body => new Request('https://example.org/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await POST(request({ choices: [a] }))).status, 400);
  assert.equal((await POST(request({ name: 'Jane', email: 'jane@example.org', choices: [] }))).status, 400);
  assert.equal(stored.length, 0);
  const submitted = { name: 'Jane', email: 'JANE@example.org', choices: [a] };
  for (let i = 0; i < 2; i++) {
    const vote = await POST(request(submitted));
    assert.equal(vote.status, 200);
    assert.deepEqual(await vote.json(), {ok: true});
  }
  assert.equal(stored.length, 2);
  let role;
  const { GET } = mockRoute('src/app/api/admin/louies/ballots/route.ts', {
    'next/headers': { cookies: () => ({ get: () => ({ value: 'test' }) }) },
    '@/data/louiesBallot2026': data,
    '@/lib/adminAuth': { SESSION_COOKIE: 'session', verifySession: () => role ? {role} : null },
    '@/lib/louiesVoters': voters,
    '@/lib/gallery': { galleryConfigured: () => true, listLouiesBallots: async () => [...stored, {choices: [b], createdAt: '2026-11-29T00:00:00.000Z'}] },
  });
  for (const who of [undefined, 'member']) {
    role = who;
    const response = await GET();
    assert.equal(response.status, 401);
    assert.equal(await response.text(), '');
  }
  role = 'admin';
  const csv = await GET();
  assert.equal(csv.status, 200);
  assert.equal(csv.headers.get('Cache-Control'), 'private, no-store');
  const body = await csv.text();
  assert.equal((body.match(/jane@example.org/g) || []).length, 2);
  assert(body.includes('"Yes","A"') && body.includes('"Legacy ballot","B"'));
}
checkRoutes().then(() => console.log('PASS: public voting, required voter fields, duplicate review, and admin-only export')).catch(error => { console.error(error); process.exitCode = 1; });
