import { awards2026, awardSections2026 } from "./louies2026";

export type BallotCandidate = { id: string; name: string };
export type BallotCategory = { id: string; name: string; candidates: readonly BallotCandidate[]; section?: string };

// Populate only with organizer-approved finalists, using existing award IDs.
// Keep candidate IDs stable after votes start. A missing award is not on the ballot.
const finalists: Partial<Record<string, readonly BallotCandidate[]>> = {};
const votingApproved = false;
export const votingPath = "/events/louies/2026/vote";
export const ballotCategories: BallotCategory[] = awards2026.flatMap(award => {
  const candidates = finalists[award.id];
  return candidates && candidates.length > 0
    ? [{ id: award.id, name: award.name, section: award.section, candidates }]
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

type NominationDraft = {
  name: string;
  nominations: readonly { awardId: string; nominee: string; organization?: string }[];
};

function candidateKey(label: string) {
  return label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// Read-only draft. Never pass nomination records, contact details, or reasons to the ballot.
export function makeBallotDraft(records: readonly NominationDraft[]) {
  const byAward = new Map<string, Map<string, BallotCandidate>>();
  let needsReview = 0;
  for (const record of records) for (const n of record.nominations) {
    const award = awards2026.find(a => a.id === n.awardId);
    if (!award) continue;
    const nominee = n.nominee.trim().replace(/\s+/g, " ");
    const org = n.organization?.trim().replace(/\s+/g, " ");
    if (!nominee) continue;
    const self = /^(me|myself)$/i.test(nominee);
    // Organizer confirmed the display name on the Favorite Founder self-entry.
    const confirmedSelf = self && award.id === "favorite-founder" && /^dan$/i.test(record.name.trim()) ? "Dan Ross-Li" : null;
    if (self && !confirmedSelf) needsReview++;
    const display = confirmedSelf ?? (self ? record.name.trim() + " (name to confirm)" : nominee);
    let label = award.section === "company" && org ? org : display;
    // Resolve common trade names and spelling variants without changing the submissions.
    const labelKey = candidateKey(label);
    if (award.section === "company") {
      if (["kyndly-technologies", "kyndly-benefits"].includes(labelKey)) label = "Kyndly";
      if (labelKey === "dg" && /^(nate|nate royal)$/i.test(nominee)) label = "DueGooder";
    } else if (!self) {
      if (org?.toLowerCase() === "moneybot" && ["sai-koli", "venkat-sai-kolli"].includes(labelKey)) label = "Venkat Sai Kolli";
      if (labelKey === "logan" && org?.toLowerCase() === "forecastr") label = "Logan Burchett";
      if (labelKey === "maya-jammer") label = "Maya Jamner";
      if (labelKey === "ben-reno-webber") label = "Ben Reno-Weber";
    }
    const key = candidateKey(label);
    if (key) {
      let candidates = byAward.get(award.id);
      if (!candidates) { candidates = new Map(); byAward.set(award.id, candidates); }
      const prior = candidates.get(key);
      if (!prior || (label.length > prior.name.length && !self)) candidates.set(key, { id: key, name: label });
    }
  }
  const categories = awardSections2026.flatMap(section => awards2026.filter(a => a.section === section.id)).flatMap(award => {
    const candidates = byAward.get(award.id);
    return candidates?.size ? [{
      id: award.id,
      name: award.name,
      section: award.section,
      candidates: Array.from(candidates.values()).sort((a, b) => a.name.localeCompare(b.name)),
    }] : [];
  });
  return { categories, needsReview };
}
