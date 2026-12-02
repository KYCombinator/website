import { awards2026, awardSections2026 } from "./louies2026";

export type BallotCandidate = { id: string; name: string };
export type BallotCategory = { id: string; name: string; description?: string; candidates: readonly BallotCandidate[]; section?: string };

// Populate only with organizer-approved finalists, using existing award IDs.
// Keep candidate IDs stable after votes start. A missing award is not on the ballot.
const finalists: Partial<Record<string, readonly BallotCandidate[]>> = {
  "favorite-founder": [
    { id: "akhil-suresh-nair", name: "Akhil Suresh Nair" },
    { id: "austin-lopesilvero", name: "Austin Lopesilvero" },
    { id: "buddy-bockweg", name: "Buddy Bockweg" },
    { id: "corey-wood", name: "Corey Wood" },
    { id: "dan-ross-li", name: "Dan Ross-Li" },
    { id: "di-tran", name: "Di Tran" },
    { id: "jack-manzella", name: "Jack Manzella" },
    { id: "janelle-jones", name: "Janelle Jones" },
    { id: "jen-ciessau", name: "Jenn Ciessau" },
    { id: "nate-royal", name: "Nate Royal" },
    { id: "robin-bartram-brown", name: "Robin Bartram Brown" },
    { id: "steven-plappert", name: "Steven Plappert" },
  ],
  "assistant-to-founder": [
    { id: "annie-clouse", name: "Annie Clouse" },
    { id: "ethan-havertape", name: "Ethan Havertape" },
    { id: "logan-burchett", name: "Logan Burchett" },
    { id: "spencer-wylie", name: "Spencer Wylie" },
    { id: "venkat-sai-kolli", name: "Venkat Sai Kolli" },
    { id: "zaid-bulbul", name: "Zaid Bulbul" },
  ],
  "comeback-kid": [
    { id: "brad-luttrell", name: "Brad Luttrell" },
    { id: "dan-ross-li", name: "Dan Ross-Li" },
    { id: "maya-jamner", name: "Maya Jamner" },
    { id: "steven-plappert", name: "Steven Plappert" },
  ],
  "founder-therapist": [
    { id: "austin-lopesilvero", name: "Austin Lopesilvero" },
    { id: "brigid-morrissey", name: "Brigid Morrissey" },
    { id: "garrett-fahrbach", name: "Garrett Fahrbach" },
    { id: "greg-langdon", name: "Greg Langdon" },
    { id: "jenn-callahan", name: "Jenn Callahan" },
    { id: "kevin-gibson", name: "Kevin Gibson" },
    { id: "monica-bilak", name: "Monica Bilak" },
    { id: "steve-huey", name: "Steve Huey" },
  ],
  "patron-saint": [
    { id: "jpmorgan-s-louisville-startup-banking-team", name: "JPMorganChase Team" },
    { id: "sara-blackmer", name: "Sara Blackmer" },
    { id: "steve-huey", name: "Steve Huey" },
    { id: "weyland-ventures", name: "Lee Weyland" },
    { id: "garrett-french", name: "Garrett French" },
    { id: "community-foundation-of-louisville", name: "Community Foundation of Louisville" },
  ],
  "warm-intro": [
    { id: "andy-steen", name: "Andy Steen" },
    { id: "dan-ross-li", name: "Dan Ross-Li" },
    { id: "elizabeth-rounsavall", name: "Elizabeth Rounsavall" },
    { id: "lisa-bajorinas", name: "Lisa Bajorinas" },
    { id: "maggie-harlow", name: "Maggie Harlow" },
    { id: "mark-morrissey", name: "Mark Morrissey" },
    { id: "zeeshan-bhatti", name: "Zeeshan Bhatti" },
  ],
  "favorite-angel": [
    { id: "ankur-gopal", name: "Ankur Gopal" },
    { id: "brook-smith", name: "Brook Smith" },
    { id: "garrett-french", name: "Garrett French" },
    { id: "gill-holland", name: "Gill Holland" },
    { id: "kevin-porter", name: "Kevin Porter" },
    { id: "vik-chadha", name: "Vik Chadha" },
  ],
  "bench-builder": [
    { id: "austin-lopesilvero", name: "Austin Lopesilvero" },
    { id: "casey-murphy", name: "Casey Murphy" },
    { id: "dave-knox", name: "Dave Knox" },
    { id: "jenn-callahan", name: "Jenn Callahan" },
    { id: "kevin-smith", name: "Kevin Smith" },
  ],
  "early-adopter": [
    { id: "aaron-rosenberg", name: "Aaron Rosenberg" },
    { id: "ed-wooley", name: "Ed Wooley" },
    { id: "nat-bishop", name: "Nat Bishop" },
  ],
  "show-me-the-money": [
    { id: "action-intel", name: "Action Intel" },
    { id: "eql-games", name: "EQL Games" },
    { id: "raapid-inc", name: "RAAPID Inc." },
    { id: "sofab-inks", name: "Sofab Inks" },
  ],
  "highest-velocity": [
    { id: "duegooder", name: "DueGooder" },
    { id: "kyndly", name: "Kyndly" },
    { id: "sofab-inks", name: "Sofab Inks" },
  ],
  "mvp": [
    { id: "arclite", name: "Arclite" },
    { id: "francis-lego", name: "Michael Francis" },
  ],
  "middle-out": [
    { id: "concord-lp", name: "Concord LP" },
    { id: "imprintbio", name: "ImprintBio" },
    { id: "janelle-jones", name: "Janelle Jones" },
    { id: "mmy", name: "MMY" },
    { id: "rebarai", name: "RebarAI" },
  ],
  "hey-check-this-out": [
    { id: "dan-ross-li", name: "Dan Ross-Li" },
    { id: "di-tran", name: "Di Tran" },
    { id: "michael-francis", name: "Michael Francis" },
    { id: "stacy-griggs", name: "Stacy Griggs" },
  ],
  "up-all-night": [
    { id: "jonathan-vanderford", name: "Jonathan Vanderford" },
    { id: "maya-jamner", name: "Maya Jamner" },
    { id: "nick-mattingly", name: "Nick Mattingly" },
  ],
  "gift-of-gab": [
    { id: "ben-reno-weber", name: "Ben Reno-Weber" },
  ],
  "most-school-spirit": [
    { id: "janelle-jones", name: "Janelle Jones" },
    { id: "steven-plappert", name: "Steven Plappert" },
    { id: "waleed-bahouth", name: "Waleed Bahouth" },
  ],
  "dinesh-gilfoyle": [
    { id: "dalton-powell-izaak-prats", name: "Dalton Powell & Izaak Prats" },
    { id: "steven-plappert-logan-burchett", name: "Steven Plappert & Logan Burchett" },
  ],
  "drip-loma": [
    { id: "annie-clouse", name: "Annie Clouse" },
    { id: "jen-hartman", name: "Jenn Ciessau" },
    { id: "jonathan-vanderford", name: "Jonathan Vanderford" },
  ],
};
const votingApproved = true;
export const votingPath = "/events/louies/2026/vote";
export const ballotCategories: BallotCategory[] = awards2026.flatMap(award => {
  const candidates = finalists[award.id];
  return candidates && candidates.length > 0
    ? [{ id: award.id, name: award.name, description: award.description, section: award.section, candidates }]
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
