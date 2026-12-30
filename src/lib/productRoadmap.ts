import { z } from "zod";

const short = z.string().max(300);
const long = z.string().max(3000);
const id = z.string().uuid();
const date = z
  .string()
  .refine(
    (v) =>
      !v ||
      (/^\d{4}-\d{2}-\d{2}$/.test(v) &&
        !isNaN(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v),
    "Enter a valid date.",
  );
const approval = z.enum(["draft", "approved"]);
export const statuses = [
  "considering",
  "active",
  "testing",
  "parked",
  "complete",
] as const;
export const statusLabels: Record<(typeof statuses)[number], string> = {
  considering: "Considering",
  active: "Active",
  testing: "Testing",
  parked: "Parked",
  complete: "Complete",
};
const outcomeSchema = z.object({
  id,
  title: short,
  description: long,
  metric: short,
  baseline: short,
  target: short,
  approval,
});
const problemSchema = z.object({
  id,
  outcomeId: id,
  title: short,
  context: long,
  evidence: long,
  nextCheck: date,
  status: z.enum(["open", "investigating", "waiting", "resolved", "parked"]),
});
const betSchema = z.object({
  id,
  outcomeId: id,
  problemId: z.union([id, z.literal("")]),
  title: short,
  hypothesis: long,
  successSignal: long,
  status: z.enum(statuses),
  approval,
  confidence: z.enum(["", "low", "medium", "high"]),
  targetDate: date,
  reviewDate: date,
  aiScope: long,
  humanDecision: long,
  findings: long,
  owner: short,
});
const ideaSchema = z.object({
  id,
  outcomeId: z.union([id, z.literal("")]),
  title: short,
  notes: long,
});
export const roadmapSchema = z
  .object({
    version: z.literal(1),
    title: short,
    context: long,
    outcomes: z.array(outcomeSchema).max(25),
    problems: z.array(problemSchema).max(75),
    bets: z.array(betSchema).max(100),
    ideas: z.array(ideaSchema).max(100),
  })
  .superRefine((doc, ctx) => {
    const ids = [
      ...doc.outcomes,
      ...doc.problems,
      ...doc.bets,
      ...doc.ideas,
    ].map((x) => x.id);
    if (new Set(ids).size !== ids.length)
      ctx.addIssue({ code: "custom", message: "Duplicate item IDs." });
    const outcomes = new Set(doc.outcomes.map((o) => o.id));
    const problems = new Map(doc.problems.map((p) => [p.id, p.outcomeId]));
    if (
      doc.problems.some((p) => !outcomes.has(p.outcomeId)) ||
      doc.bets.some(
        (b) =>
          !outcomes.has(b.outcomeId) ||
          (b.problemId && problems.get(b.problemId) !== b.outcomeId),
      ) ||
      doc.ideas.some((i) => i.outcomeId && !outcomes.has(i.outcomeId))
    )
      ctx.addIssue({
        code: "custom",
        message:
          "Every problem and bet needs a valid outcome. Related problems must belong to that outcome.",
      });
  });
export type Roadmap = z.infer<typeof roadmapSchema>;
export type Outcome = z.infer<typeof outcomeSchema>;
export type Problem = z.infer<typeof problemSchema>;
export type Bet = z.infer<typeof betSchema>;
export type Idea = z.infer<typeof ideaSchema>;
export const blankRoadmap = (): Roadmap => ({
  version: 1,
  title: "Untitled product roadmap",
  context: "",
  outcomes: [],
  problems: [],
  bets: [],
  ideas: [],
});
export const makeOutcome = (id: string): Outcome => ({
  id,
  title: "",
  description: "",
  metric: "",
  baseline: "",
  target: "",
  approval: "draft",
});
export const makeProblem = (id: string, outcomeId: string): Problem => ({
  id,
  outcomeId,
  title: "",
  context: "",
  evidence: "",
  nextCheck: "",
  status: "open",
});
export const makeBet = (
  id: string,
  outcomeId: string,
  problemId = "",
): Bet => ({
  id,
  outcomeId,
  problemId,
  title: "",
  hypothesis: "",
  successSignal: "",
  status: "considering",
  approval: "draft",
  confidence: "",
  targetDate: "",
  reviewDate: "",
  aiScope: "",
  humanDecision: "",
  findings: "",
  owner: "",
});
export const makeIdea = (id: string, outcomeId = ""): Idea => ({
  id,
  outcomeId,
  title: "",
  notes: "",
});
// Entirely fictional example. No real company strategy or customer data.
export function exampleRoadmap(): Roadmap {
  const outcomeId = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab1",
    problemId = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab2";
  return {
    ...blankRoadmap(),
    title: "Example · Local booking app",
    context:
      "Fictional example: a two-person team helps people reserve neighborhood classes. The numbers below are illustrative, not real results.",
    outcomes: [
      {
        ...makeOutcome(outcomeId),
        title: "More people book their first class",
        description:
          "New visitors complete a reservation rather than just browse the directory.",
        metric: "7-day visitor-to-first-booking rate",
        baseline: "12 of 100 visitors (12%)",
        target: "20% in the next measured cohort",
        approval: "approved",
      },
    ],
    problems: [
      {
        ...makeProblem(problemId, outcomeId),
        title: "People abandon the booking form",
        context:
          "The current form has six steps. Find where users leave before choosing a solution.",
        evidence: "Example: 40 started a booking, 12 completed it.",
        status: "investigating",
      },
    ],
    bets: [
      {
        ...makeBet(
          "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab3",
          outcomeId,
          problemId,
        ),
        title: "Reduce the booking form to two steps",
        hypothesis:
          "If we remove unnecessary questions, more people will finish their first reservation.",
        successSignal:
          "Track starts and completions by cohort; compare the rate and raw counts to baseline.",
        aiScope:
          "Analyze funnel events, propose a simpler flow, implement with existing copy, add instrumentation and tests.",
        humanDecision:
          "Review which questions are genuinely required; approve the new flow before release.",
        confidence: "medium",
        status: "considering",
        owner: "Product",
      },
    ],
    ideas: [
      {
        ...makeIdea("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab4", outcomeId),
        title: "Let users save favorite classes",
        notes: "Capture for later. Which outcome would this actually move?",
      },
    ],
  };
}
export function removeOutcome(doc: Roadmap, id: string): Roadmap {
  return {
    ...doc,
    outcomes: doc.outcomes.filter((o) => o.id !== id),
    problems: doc.problems.filter((p) => p.outcomeId !== id),
    bets: doc.bets.filter((b) => b.outcomeId !== id),
    ideas: doc.ideas.map((i) =>
      i.outcomeId === id ? { ...i, outcomeId: "" } : i,
    ),
  };
}
export function removeProblem(doc: Roadmap, id: string): Roadmap {
  return {
    ...doc,
    problems: doc.problems.filter((p) => p.id !== id),
    bets: doc.bets.map((b) =>
      b.problemId === id ? { ...b, problemId: "" } : b,
    ),
  };
}
export function timelineGroups(doc: Roadmap) {
  const dated = doc.bets
    .filter(
      (b) => b.targetDate && b.status !== "parked" && b.status !== "complete",
    )
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));
  const groups: Record<string, Bet[]> = {};
  for (const b of dated) {
    const month = b.targetDate.slice(0, 7);
    (groups[month] ??= []).push(b);
  }
  return {
    groups,
    unscheduled: doc.bets.filter(
      (b) => !b.targetDate && b.status !== "parked" && b.status !== "complete",
    ),
  };
}
