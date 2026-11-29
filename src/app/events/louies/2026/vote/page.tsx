import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Container, PageHero } from "@/app/components/fm";
import { ballotCategories, votingOpen, votingPath } from "@/data/louiesBallot2026";
import { SESSION_COOKIE, verifySession } from "@/lib/adminAuth";
import BallotForm from "./BallotForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Vote | The Louies 2026 | KYX",
  robots: { index: false, follow: false },
};

export default function LouiesVote() {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  return <>
    <PageHero eyebrow="Kentucky Startup Awards · Voting" title="Vote for the Louies." />
    <Container className="mx-auto max-w-[680px] py-10">
      {!votingOpen ? <p>Voting is closed.</p> : !session ? (
        <div className="space-y-5">
          <p>Sign in with an email code to vote. No password needed.</p>
          <Link className="inline-block bg-[#16130f] px-5 py-3 text-[#f4f1ea]" href={"/login?redirect=" + encodeURIComponent(votingPath)}>Sign in to vote</Link>
        </div>
      ) : <BallotForm categories={ballotCategories} />}
    </Container>
  </>;
}
