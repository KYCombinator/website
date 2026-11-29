import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Container, PageHero } from "@/app/components/fm";
import BallotForm from "@/app/events/louies/2026/vote/BallotForm";
import { ballotCategories, type BallotCategory } from "@/data/louiesBallot2026";
import { SESSION_COOKIE, verifySession } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
const examples: BallotCategory[] = [
  { id: "bench-builder", name: "Bench Builder", candidates: [{ id: "a", name: "Example nominee A" }, { id: "b", name: "Example nominee B" }] },
  { id: "patron-saint", name: "Patron Saint of Startups", candidates: [{ id: "c", name: "Example nominee C" }, { id: "d", name: "Example nominee D" }] },
];

export default function BallotPreview() {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (session?.role !== "admin") redirect("/login?redirect=/admin/louies/ballot-preview");
  return <>
    <PageHero eyebrow="Kentucky Startup Awards · Voting" title="Vote for the Louies." />
    <Container className="mx-auto max-w-[680px] space-y-6 py-10">
      <nav className="flex flex-wrap gap-4" aria-label="Louies admin">
        <a className="underline" href="/admin/louies">Nominations</a>
        <a className="underline" href="/admin/louies/results">Voting results</a>
      </nav>
      <p className="border border-[#cec7b8] p-3">Admin preview only. {ballotCategories.length ? "Finalist slate." : "Example names until finalists are set."} No votes are recorded.</p>
      <BallotForm preview categories={ballotCategories.length ? ballotCategories : examples} />
    </Container>
  </>;
}
