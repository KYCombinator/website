// The Louies 2026 event: one source of truth for date, venue, and links.
// Every Louies surface (hub, ballot, banner, homepage, archives) reads from here.

export const louiesEvent2026 = {
  name: "The Louies",
  subtitle: "Louisville Startup Awards",
  year: 2026,
  dateLabel: "Thursday, December 10",
  shortDate: "Dec 10",
  timeLabel: "6:00 to 8:30 PM",
  venue: "Solyco Capital",
  address: "111 W Main St, 2nd floor, Louisville, KY",
  // Eastern time. The banner and countdown hide once the event has ended.
  startsAt: "2026-12-10T18:00:00-05:00",
  endsAt: "2026-12-10T20:30:00-05:00",
  registerUrl: "https://luma.com/blnxi67y",
  hubPath: "/events/louies/2026",
  votePath: "/events/louies/2026/vote",
  nominatePath: "/events/louies/2026/nominate",
  pastWinnersPath: "/events/louies/past-winners",
  shareUrl: "https://kycombinator.com/events/louies/2026/vote",
} as const;

// Flip to true the morning after the event, once `winners2026` is filled in.
// In the same change, set votingApproved = false in louiesBallot2026.ts (the
// production verify script expects the vote button only while voting is open).
// The hub then leads with the winners instead of voting.
export const winnersAnnounced2026 = false;

// awardId (from louies2026.ts) -> winner display name.
export const winners2026: Partial<Record<string, string>> = {};

export function louiesHasEnded(now: Date = new Date()): boolean {
  return now.getTime() >= new Date(louiesEvent2026.endsAt).getTime();
}
