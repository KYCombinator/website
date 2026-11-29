import { awards2026 } from "./louies2026";

export type BallotCandidate = { id: string; name: string };
export type BallotCategory = { id: string; name: string; candidates: readonly BallotCandidate[] };

// Populate only with organizer-approved finalists, using existing award IDs.
// Keep candidate IDs stable after votes start. A missing award is not on the ballot.
const finalists: Partial<Record<string, readonly BallotCandidate[]>> = {};
const votingApproved = false;
export const votingPath = "/events/louies/2026/vote";
export const ballotCategories: BallotCategory[] = awards2026.flatMap(award => {
  const candidates = finalists[award.id];
  return candidates && candidates.length >= 2
    ? [{ id: award.id, name: award.name, candidates }]
    : [];
});
export const votingOpen = votingApproved && ballotCategories.length > 0;

export type BallotChoice = { awardId: string; candidateId: string };
export function parseBallot(input: unknown, categories: readonly BallotCategory[]): BallotChoice[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > categories.length) return null;
  const allowed = new Map(categories.map(c => [c.id, new Set(c.candidates.map(n => n.id))]));
  const used = new Set<string>();
  const choices: BallotChoice[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const { awardId, candidateId } = item;
    if (typeof awardId !== "string" || typeof candidateId !== "string" ||
        used.has(awardId) || !allowed.get(awardId)?.has(candidateId)) return null;
    used.add(awardId);
    choices.push({ awardId, candidateId });
  }
  return choices;
}

export function tallyBallots(ballots: readonly BallotChoice[][], categories: readonly BallotCategory[]) {
  const tally = new Map<string, Map<string, number>>();
  for (const category of categories) tally.set(category.id, new Map(category.candidates.map(c => [c.id, 0])));
  for (const ballot of ballots) {
    const seen = new Set<string>();
    for (const { awardId, candidateId } of ballot) {
      const counts = tally.get(awardId);
      const count = counts?.get(candidateId);
      if (counts && count !== undefined && !seen.has(awardId)) {
        counts.set(candidateId, count + 1);
        seen.add(awardId);
      }
    }
  }
  return categories.map(category => ({
    ...category,
    candidates: category.candidates.map(c => ({ ...c, votes: tally.get(category.id)?.get(c.id) ?? 0 }))
      .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name)),
  }));
}
