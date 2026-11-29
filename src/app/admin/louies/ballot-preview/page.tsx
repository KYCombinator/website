import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Container } from "@/app/components/fm";
import BallotForm from "@/app/events/louies/2026/vote/BallotForm";
import BallotHero from "@/app/events/louies/2026/vote/BallotHero";
import { ballotCategories, makeBallotDraft } from "@/data/louiesBallot2026";
import { SESSION_COOKIE, verifySession } from "@/lib/adminAuth";
import { galleryConfigured, listLouiesNominations } from "@/lib/gallery";

export const dynamic = "force-dynamic";

export default async function BallotPreview() {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (session?.role !== "admin") redirect("/login?redirect=/admin/louies/ballot-preview");
  const records = !ballotCategories.length && galleryConfigured() ? await listLouiesNominations().catch(() => null) : null;
  const draft = records === null ? null : makeBallotDraft(records);
  const categories = ballotCategories.length ? ballotCategories : draft?.categories ?? [];
  return <>
    <BallotHero />
    <Container className="mx-auto max-w-[740px] space-y-6 py-10">
      <nav className="flex flex-wrap gap-4 text-sm" aria-label="Louies admin">
        <a className="underline" href="/admin/louies">Nominations</a>
        <a className="underline" href="/admin/louies/results">Voting results</a>
      </nav>
      <div className="border border-[#cec7b8] p-4 text-sm">
        <p><strong>Admin preview.</strong> {draft ? "Pulled from current nominations." : "Final ballot review."} No votes are recorded.</p>
        {draft && <p>{records?.length} submissions · {categories.length} awards with nominees</p>}
        {draft && draft.needsReview > 0 && <p>{draft.needsReview} self-nomination {draft.needsReview === 1 ? "needs" : "need"} a display-name check before voting opens.</p>}
      </div>
      {categories.length ? <BallotForm preview categories={categories} /> : <p>{records === null ? "The nominations could not be loaded." : "There are no nominations to display yet."}</p>}
    </Container>
  </>;
}
