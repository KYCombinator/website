import { cookies } from "next/headers";
import { ballotCategories } from "@/data/louiesBallot2026";
import { SESSION_COOKIE, verifySession } from "@/lib/adminAuth";
import { galleryConfigured, listLouiesBallots } from "@/lib/gallery";
import { louiesCsvCell } from "@/lib/louiesVoters";

export const dynamic = "force-dynamic";
const respond = (status: number) => new Response(null, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (session?.role !== "admin") return respond(401);
  if (!galleryConfigured()) return respond(503);

  try {
    const ballots = await listLouiesBallots();
    const counts = new Map<string, number>();
    for (const ballot of ballots) if (ballot.email) counts.set(ballot.email, (counts.get(ballot.email) ?? 0) + 1);
    const rows = [
      ["Submitted at (UTC)", "Name", "Email", "Duplicate email", ...ballotCategories.map(category => category.name)],
      ...ballots.map(ballot => {
        const picks = new Map(ballot.choices.map(choice => [choice.awardId, choice.candidateId]));
        return [
          ballot.createdAt, ballot.name ?? "", ballot.email ?? "",
          ballot.email ? ((counts.get(ballot.email) ?? 0) > 1 ? "Yes" : "No") : "Legacy ballot",
          ...ballotCategories.map(category => category.candidates.find(candidate => candidate.id === picks.get(category.id))?.name ?? ""),
        ];
      }),
    ];
    return new Response("\ufeff" + rows.map(row => row.map(louiesCsvCell).join(",")).join("\r\n") + "\r\n", {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="louies-2026-ballots.csv"',
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return respond(503);
  }
}
