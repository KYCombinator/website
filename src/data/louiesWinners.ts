// Past Louies winners, one entry per year. Feeds the archive pages and the
// Louies Past Winners page (/events/louies/past-winners). Award names match the award
// names used on each year's archive page so winners can be looked up by name.

export type LouiesWinner = { award: string; winner: string };
export type LouiesWinnerYear = { year: number; winners: LouiesWinner[] };

export const louiesWinners: LouiesWinnerYear[] = [
  {
    year: 2025,
    // TODO: Rachel to supply 2025 winners.
    winners: [],
  },
  {
    year: 2024,
    winners: [
      { award: "Louisville's Favorite Founder", winner: "Steven Plappert" },
      { award: "Louisville's Favorite Co-Founder", winner: "Logan Burchett" },
      { award: "Louisville's Favorite Community Supporter", winner: "Garrett French" },
      { award: "Most Improved Founder", winner: "Aaron Peabody" },
      { award: "Louisville's Favorite Angel Investor", winner: "Gill Holland" },
      { award: "Best Fundraise", winner: "LullaFeed" },
      { award: "Best Startup Award", winner: "RxLightning" },
      { award: "MVP Award - Best MVP", winner: "The Nori Project" },
      { award: "SPAM Award - Best E-mail Marketing", winner: "Xena Intelligence" },
    ],
  },
];

/** Winner lookup for one year: award name -> winner. */
export function winnersByAward(year: number): Record<string, string> {
  const entry = louiesWinners.find((y) => y.year === year);
  const map: Record<string, string> = {};
  for (const w of entry?.winners ?? []) map[w.award] = w.winner;
  return map;
}
