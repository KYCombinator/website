import type { Metadata } from "next";
import RoadmapEditor from "./RoadmapEditor";
export const metadata: Metadata = {
  title: "Product roadmap | KYX",
  description:
    "An outcome-led product roadmap for founders building with AI. Define problems, make bets, measure the evidence, and keep a living plan.",
  referrer: "no-referrer",
};
export default function Page() {
  return <RoadmapEditor />;
}
