// Past Louies winners, one entry per year. Feeds the archive pages and the
// Louies Past Winners page (/events/louies/past-winners). Award names match the award
// names used on each year's archive page so winners can be looked up by name.

export type LouiesWinner = { award: string; winner: string };
export type LouiesWinnerYear = { year: number; winners: LouiesWinner[] };

export const louiesWinners: LouiesWinnerYear[] = [
  {
    year: 2025,
    // From The Distill, "That's a wrap" (Dec 2025). Award names match louies.js.
    winners: [
      { award: "Louisville’s Favorite Founder", winner: "Akhil Nair" },
      { award: "Assistant to the Founder", winner: "Ethan Havertape" },
      { award: "Hey Check This Out Award", winner: "Jonathan Vanderford" },
      { award: "The Grow Relentlessly, Iterate Tirelessly (GRIT) Award", winner: "Kahlil Garmon" },
      { award: "Up all Night Award", winner: "Maya Jamner" },
      { award: "Gift of Gab Award", winner: "Timmy Tweet" },
      { award: "Founder Therapist Award", winner: "Larry Horn" },
      { award: "Warm Intro Award", winner: "Maggie Harlow" },
      { award: "Best Community Operator", winner: "Kevin Gibson" },
      { award: "Louisville's Favorite Angel Investor", winner: "Brook Smith" },
      { award: "Show me the Money Award", winner: "VSimple" },
      { award: "Highest Velocity Startup", winner: "DueGooder" },
      { award: "MVP Award", winner: "DueGooder" },
      { award: "SPAM Award", winner: "Xena Intelligence" },
    ],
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
