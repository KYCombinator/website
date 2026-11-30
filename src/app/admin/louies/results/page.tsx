import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Container, PageHero } from "@/app/components/fm";
import { ballotCategories, tallyBallots, votingOpen } from "@/data/louiesBallot2026";
import { SESSION_COOKIE, verifySession } from "@/lib/adminAuth";
import { galleryConfigured, listLouiesBallots } from "@/lib/gallery";

export const dynamic = "force-dynamic";
export default async function LouiesResults() {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (session?.role !== "admin") redirect("/login?redirect=/admin/louies/results");
  let ballots: Awaited<ReturnType<typeof listLouiesBallots>> | null = null;
  if (galleryConfigured()) {
    try { ballots = await listLouiesBallots(); } catch { /* report unavailable, not zero */ }
  }
  const tallies = ballots === null ? [] : tallyBallots(ballots.map(ballot => ballot.choices), ballotCategories);
  const emailCounts = new Map<string, number>();
  for (const ballot of ballots ?? []) if (ballot.email) emailCounts.set(ballot.email, (emailCounts.get(ballot.email) ?? 0) + 1);
  const repeats = [...emailCounts.values()].filter(count => count > 1).length;
  return <>
    <PageHero eyebrow="KYX Admin" title="Louies voting results." />
    <Container className="max-w-[820px] space-y-6 py-10">
      <a className="underline" href="/admin/louies">Back to nominations</a>
      <p>Voting is {votingOpen ? "open" : "closed"}.</p>
      {ballots === null ? <p>Voting totals are temporarily unavailable.</p> : <p>{ballots.length} {ballots.length === 1 ? "ballot" : "ballots"} submitted</p>}
      {ballots !== null && <section className="space-y-2 border-t border-[#cec7b8] pt-4">
        <h2 className="text-xl font-medium">Ballot review</h2>
        <p className="text-sm">Totals include all submissions until you deduplicate. {repeats} email {repeats === 1 ? "address appears" : "addresses appear"} more than once.</p>
        <a className="underline" href="/api/admin/louies/ballots">Download ballots CSV</a>
        {ballots.some(ballot => !ballot.email) && <p className="text-sm">Ballots submitted before this change are included. They were stored without names or email addresses.</p>}
      </section>}
      {!ballotCategories.length && <p>No finalists have been set yet.</p>}
      {tallies.map(category => <section key={category.id} className="border-t border-[#cec7b8] pt-4">
        <h2 className="text-xl font-medium">{category.name}</h2>
        <p className="text-sm">{category.candidates.reduce((sum, c) => sum + c.votes, 0)} votes cast in this award</p>
        <ul className="mt-3 space-y-2">{category.candidates.map(c => <li key={c.id} className="flex justify-between gap-4">
          <span>{c.name}</span><span className="tabular-nums">{c.votes}</span>
        </li>)}</ul>
      </section>)}
    </Container>
  </>;
}
