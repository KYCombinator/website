// Slate confirmed by Rachel: carry forward 2025, replace GRIT, add Bench Builder and Early Adopter.
// Rachel explicitly approved publication and public nominations on November 4, 2026.
// Closed Dec 2, 2026: finalists set, voting open.
export const nominationsOpen = false;
export const awardSections2026 = [
  { id: "people", name: "People awards", description: "For the founders, teammates, investors, and community builders moving Kentucky forward. Early Adopter and Patron Saint of Startups also welcome organizations." },
  { id: "company", name: "Company awards", description: "For Kentucky startups and teams: what they’ve built, shipped, and achieved." },
  { id: "unserious", name: "Totally unserious awards", description: "The personalities, the swag, the bromances, and the bits. Have fun with these." },
] as const;
export type LouieAward = { id: string; name: string; description: string; section: typeof awardSections2026[number]["id"] };
export const awards2026: LouieAward[] = [
  {
    "id": "favorite-founder",
    section: "people",
    "name": "Louisville’s Favorite Founder",
    "description": "A popularity contest for Louisville’s current favorite founder. Nominate the founder in Louisville who’s your favorite right now."
  },
  {
    "id": "assistant-to-founder",
    section: "people",
    "name": "Assistant to the Founder",
    "description": "Open to both co-founders and early-stage employees. For the co-founder or early-stage employee doing 80% of the work with 20% of the credit. It’s about the work, not the title. The Dwight Schrute of the startup world."
  },
  {
    "id": "hey-check-this-out",
    section: "unserious",
    "name": "Hey Check This Out Award",
    "description": "Why stop at one company when you can start four? This award celebrates the founder who lives in permanent \"New Venture Mode,\" generating ideas faster than the rest of us can buy domains."
  },
  {
    "id": "comeback-kid",
    section: "people",
    "name": "Comeback Kid",
    "description": "For the founder who faced a setback and came back building. Recognizing resilience, a fresh start, and the determination to keep going."
  },
  {
    "id": "up-all-night",
    section: "unserious",
    "name": "Up all Night Award",
    "description": "For the founder who seems to operate on pure adrenaline, bad coffee, and zero hours of sleep. This award honors the unstoppable night owl who’s always online, always building, and somehow always responding to Slack at 3:14 AM."
  },
  {
    "id": "gift-of-gab",
    section: "unserious",
    "name": "Gift of Gab Award",
    "description": "For the founder who always has something to say: whether it's a pitch, a rant, a story, a tangent, or a motivational sidebar nobody asked for. This award honors the unstoppable conversationalist whose words fill every room… and occasionally the entire Slack channel."
  },
  {
    "id": "founder-therapist",
    section: "people",
    "name": "Founder Therapist Award",
    "description": "For the ecosystem hero who has heard every meltdown, panic spiral, and existential startup crisis in Kentucky. They provide therapy disguised as \"founder office hours.\""
  },
  {
    id: "patron-saint",
    section: "people",
    name: "Patron Saint of Startups",
    description: "For the people and organizations that give Kentucky’s startup community room to grow. They lend space, write sponsorship checks, make time to mentor founders, or put their name behind something before it’s a sure bet."
  },
  {
    "id": "warm-intro",
    section: "people",
    "name": "Warm Intro Award",
    "description": "For the person who knows everyone and makes intros faster than LinkedIn can suggest them. The connector who keeps Kentucky's startup scene glued together."
  },
  {
    "id": "favorite-angel",
    section: "people",
    "name": "Louisville's Favorite Angel Investor",
    "description": "For the investor who believes early, invests early, and relentlessly supports founders, with money, advice, memes, or all three."
  },
  {
    "id": "show-me-the-money",
    section: "company",
    "name": "Show me the Money Award",
    "description": "For the startup that did the impossible: raised meaningful money in Kentucky without selling a kidney, sacrificing a cofounder, or moving to SF."
  },
  {
    "id": "highest-velocity",
    section: "company",
    "name": "Highest Velocity Startup",
    "description": "For Kentucky’s fastest-growing startup in 2026. That might mean revenue took off, customers came in fast, or a product release drove a surge in adoption. It’s about how fast the business grew, not just how fast the team shipped."
  },
  {
    "id": "mvp",
    section: "company",
    "name": "MVP Award",
    "description": "For the early-stage team that emphasized the \"M\" (minimum) in MVP (minimum viable product). Celebrating the team that executed in an hour rather than building perfection over a year."
  },
  {
    "id": "spam",
    section: "unserious",
    "name": "SPAM Award",
    "description": "For the startup whose growth strategy is \"send it to everyone.\" Cold emails, DMs, outreach, guerrilla tactics: if there's a channel, they've hit it."
  },
  {
    "id": "bench-builder",
    section: "people",
    "name": "Bench Builder",
    "description": "For the person building Kentucky’s bench and doing the invisible work that keeps the ecosystem alive: events, logistics, onboarding, introductions, and helping founders and operators grow."
  },
  {
    "id": "early-adopter",
    section: "people",
    "name": "Early Adopter",
    "description": "For the person or organization willing to be an early customer, try something new, and give a startup its first real chance."
  },
  {
    id: "most-school-spirit",
    section: "unserious",
    name: "Most School Spirit",
    description: "For the founder or team member repping their company’s swag everywhere. Every day is spirit day when you believe in the team."
  },
  {
    id: "middle-out",
    section: "company",
    name: "The Middle-Out",
    description: "For the cleverest solution to a problem nobody else could crack."
  },
  {
    id: "dinesh-gilfoyle",
    section: "unserious",
    name: "The Dinesh & Gilfoyle",
    description: "For the most enduring bromance of 2026."
  },
  {
    id: "drip-loma",
    section: "unserious",
    name: "The Kelly Kapoor Fashion Show at Lunch Award",
    description: "For the best-dressed founder or team member. Turning every startup event into a runway."
  }
];

// Retired awards remain identifiable in historical submissions, but are not offered on the form.
export const retiredLouieNames: Record<string, string> = {
  "exits-2026": "Exits in 2026 (retired)",
  "rip-2026": "RIP Award - Startups that died in 2026 (retired)",
  "future-founders": "Future Founders (retired)",
  "spouse-of-year": "Spouse of the Year Award (retired)",
  "community-operator": "Best Community Operator (retired)"
};
