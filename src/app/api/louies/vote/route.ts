import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ballotCategories, parseBallot, votingOpen } from "@/data/louiesBallot2026";
import { SESSION_COOKIE, verifySession } from "@/lib/adminAuth";
import { createLouiesBallot, galleryConfigured } from "@/lib/gallery";

export const dynamic = "force-dynamic";
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function POST(request: Request) {
  if (!votingOpen) return error("Voting is closed.", 403);
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) return error("Sign in again to submit your ballot.", 401);
  if (!galleryConfigured()) return error("Voting is temporarily unavailable.", 503);
  if (!request.headers.get("content-type")?.includes("application/json")) return error("Invalid ballot.", 400);
  try {
    const raw = await request.text();
    if (raw.length > 16000) return error("Ballot is too large.", 413);
    let body: { choices?: unknown } | null;
    try { body = JSON.parse(raw); } catch { return error("Invalid ballot.", 400); }
    const choices = parseBallot(body?.choices, ballotCategories);
    if (!choices) return error("Pick at least one finalist and no more than one per award.", 400);
    const saved = await createLouiesBallot(session.email, choices);
    if (!saved) return error("You’ve already submitted a ballot.", 409);
    return NextResponse.json({ ok: true });
  } catch {
    return error("We couldn't save your ballot. Try again.", 503);
  }
}
