import { NextResponse } from "next/server";
import { ballotCategories, parseBallot, votingOpen } from "@/data/louiesBallot2026";
import { parseLouiesVoter } from "@/lib/louiesVoters";
import { createLouiesBallot, galleryConfigured } from "@/lib/gallery";

export const dynamic = "force-dynamic";
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function POST(request: Request) {
  if (!votingOpen) return error("Voting is closed.", 403);
  if (!galleryConfigured()) return error("Voting is temporarily unavailable.", 503);
  if (!request.headers.get("content-type")?.includes("application/json")) return error("Invalid ballot.", 400);
  try {
    const raw = await request.text();
    if (raw.length > 16000) return error("Ballot is too large.", 413);
    let body: { name?: unknown; email?: unknown; choices?: unknown } | null;
    try { body = JSON.parse(raw); } catch { return error("Invalid ballot.", 400); }
    const voter = parseLouiesVoter(body);
    if (!voter) return error("Enter your name and a valid email address.", 400);
    const choices = parseBallot(body?.choices, ballotCategories);
    if (!choices) return error("Pick at least one finalist and no more than one per award.", 400);
    await createLouiesBallot(voter, choices);
    return NextResponse.json({ ok: true });
  } catch {
    return error("We couldn't save your ballot. Try again.", 503);
  }
}
