import type { Metadata } from "next";
import { Container } from "@/app/components/fm";
import { ballotCategories, votingOpen } from "@/data/louiesBallot2026";
import BallotForm from "./BallotForm";
import BallotHero, { ballotTitle } from "./BallotHero";

export const dynamic = "force-dynamic";
const voteUrl = "https://kycombinator.com/events/louies/2026/vote";
const shareTitle = `${ballotTitle} | The Louies 2026`;
const shareDescription = "Meet the nominees and cast your ballot in Louisville’s 2026 startup awards.";
const shareImage = {
  url: "https://kycombinator.com/louies/louies-2026-vote-share.jpg",
  type: "image/jpeg",
  width: 1200,
  height: 627,
  alt: "The Louies 2026 Louisville Startup Awards, featuring the gold laptop trophy.",
};

export const metadata: Metadata = {
  title: "Vote | The Louies 2026 | KYX",
  description: shareDescription,
  alternates: { canonical: voteUrl },
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    url: voteUrl,
    siteName: "KYX",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [{ url: shareImage.url, alt: shareImage.alt }],
  },
};

export default function LouiesVote() {
  return <>
    <BallotHero />
    <Container className="mx-auto max-w-[740px] py-10">
      {!votingOpen ? <p>Voting is closed.</p> : <BallotForm categories={ballotCategories} />}
    </Container>
  </>;
}
