import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/adminAuth";
import { createVelocityInterest, galleryConfigured } from "@/lib/gallery";
import { notifyOrganizers, sendSubmissionReceipt } from "@/lib/email";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, n: number) => String(v || "").trim().slice(0, n);

// Velocity 2.0 interest (gauge interest). Public — email required so we can
// follow up. The three requirement confirmations must be affirmed to submit
// (we only want interest from teams that can actually meet the bar).
export async function POST(request: Request) {
  // The Velocity application sits behind the sign-in wall: a valid session is required.
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ error: "Please sign in to apply." }, { status: 401 });
  }

  if (!galleryConfigured()) {
    return NextResponse.json({ error: "Submissions not configured." }, { status: 501 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const company = clip(body?.company, 200);
  const founderName = clip(body?.founderName, 160);
  const email = clip(body?.email, 200);
  const revenue = clip(body?.revenue, 200);
  const customers = clip(body?.customers, 200);
  const metrics = clip(body?.metrics, 2000);
  // Multiple start windows now; store as a comma-joined string.
  const quarter = (Array.isArray(body?.quarters) ? body.quarters : [])
    .map((q: unknown) => clip(q, 60))
    .filter(Boolean)
    .slice(0, 6)
    .join(", ");
  const acknowledged = !!body?.acknowledged;

  if (!company) return NextResponse.json({ error: "Company name is required." }, { status: 400 });
  if (!founderName) return NextResponse.json({ error: "Founder name is required." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  if (!revenue) return NextResponse.json({ error: "Add your current revenue." }, { status: 400 });
  if (!customers) return NextResponse.json({ error: "Add your current customer count." }, { status: 400 });
  if (!quarter) return NextResponse.json({ error: "Pick at least one time you could start." }, { status: 400 });
  if (!acknowledged) {
    return NextResponse.json(
      { error: "Please acknowledge the criteria to qualify." },
      { status: 400 }
    );
  }

  const rec = await createVelocityInterest({
    company,
    founderName,
    email,
    revenue,
    customers,
    metrics,
    quarter,
    // A single acknowledgement now covers all three criteria.
    canTriple: acknowledged,
    canCommit: acknowledged,
    hasBacker: acknowledged,
  });

  await notifyOrganizers(
    `New Velocity 2.0 interest — ${company}`,
    `${founderName} (${email}) from ${company} expressed interest in Velocity 2.0.\n\n` +
      `Current revenue: ${revenue}\nCurrent customers: ${customers}\n` +
      `Could start: ${quarter}\n\n` +
      `Other metrics/context:\n${metrics || "—"}\n\n` +
      `Acknowledged the criteria ✓\n\n` +
      `Review in the admin dashboard: https://kycombinator.com/admin\n\nInterest id: ${rec.id}`
  );
  await sendSubmissionReceipt(email, founderName, "Velocity 2.0 interest");

  return NextResponse.json({ ok: true });
}
