import type { Metadata } from "next";
import { Container } from "@/app/components/fm";
import { ballotCategories, votingOpen } from "@/data/louiesBallot2026";
import BallotForm from "./BallotForm";
import BallotHero from "./BallotHero";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Vote | The Louies 2026 | KYX",
  robots: { index: false, follow: false },
};

export default function LouiesVote() {
  return <>
    <BallotHero />
    <Container className="mx-auto max-w-[740px] py-10">
      {!votingOpen ? <p>Voting is closed.</p> : <BallotForm categories={ballotCategories} />}
    </Container>
  </>;
}
