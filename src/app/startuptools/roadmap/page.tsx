import type { Metadata } from "next";
import RoadmapEditor from "./RoadmapEditor";
export const metadata: Metadata = {
  title: "Product roadmap | KYX",
  description:
    "A revenue-led roadmap for agentic startups. Set company goals, quantify and cut feature bets, and export a weekly agent execution plan.",
  referrer: "no-referrer",
};
export default function Page() {
  return <RoadmapEditor />;
}
