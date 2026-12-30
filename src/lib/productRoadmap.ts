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
// A teaching adaptation of Swell's actual public-facing product strategy.
// Every measurement and target below is invented, not actual company data.
export function exampleRoadmap(): Roadmap {
  const consumer = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab1";
  const friction = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab2";
  const clarity = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab3";
  const work = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab4";
  const habit = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab5";
  return {
    ...blankRoadmap(),
    title: "Swell · Example product roadmap",
    context:
      "Swell helps people understand their patterns and change what gets in the way of their relationships. This teaching example is based on Swell’s real outcome-led roadmap. ALL metrics, counts, targets and evidence figures are invented for illustration; this is not a live roadmap or a statement of company performance or delivery commitments.",
    outcomes: [
      {
        ...makeOutcome(consumer),
        title: "More new users become paying subscribers",
        description:
          "Help new consumer users understand the value of Swell and experience enough of it to decide whether to subscribe.",
        metric: "Eligible new consumer sign-ups that subscribe within 7 days",
        baseline: "ILLUSTRATIVE: 18 of 150 (12%)",
        target: "ILLUSTRATIVE: 24 of 150 (16%)",
        approval: "approved",
      },
      {
        ...makeOutcome(work),
        title: "Employees return to Swell around real teammate interactions",
        description:
          "People shouldn't have to remember to open an app to work on how they collaborate. Help them apply what they know about a teammate when it matters.",
        metric:
          "Invited employees who activate; activated employees who repeat a meeting-linked action",
        baseline: "ILLUSTRATIVE: 16 of 50 invited activate; 6 of 16 repeat",
        target: "ILLUSTRATIVE: 25 of 50 activate; 12 of 25 repeat",
        approval: "draft",
      },
    ],
    problems: [
      {
        ...makeProblem(friction, consumer),
        title: "New users leave before they see the value of the product",
        context:
          "Identify where people stop during onboarding before deciding whether to remove, simplify or repair a step. Distinguish confirmed failure from ordinary abandonment.",
        evidence:
          "ILLUSTRATIVE: 45 of 150 eligible sign-ups reached the paywall. The remaining 105 did not reach it within the observation window; the cause is not yet established.",
        status: "investigating",
      },
      {
        ...makeProblem(clarity, consumer),
        title: "People may not understand what they get when they subscribe",
        context:
          "A paywall visit does not mean people understand what the paid product does. Investigate the offer and the product experience leading into it separately from onboarding friction.",
        evidence:
          "ILLUSTRATIVE: 18 of 45 people who reached the paywall subscribed (40%). This diagnostic does not explain why the other 27 did not subscribe.",
        status: "open",
      },
      {
        ...makeProblem(habit, work),
        title:
          "Knowing a teammate’s communication style isn’t the same as using it in the moment",
        context:
          "An employee might learn a useful pattern and forget it before their next meeting. Find out whether the missing piece is access at the moment of need, rather than more lessons.",
        evidence:
          "ILLUSTRATIVE: 16 of 50 invited employees activated; 6 of those 16 repeated a meeting-linked action. Find out what happened in the first and subsequent interactions.",
        status: "investigating",
      },
    ],
    bets: [
      {
        ...makeBet("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab6", consumer, friction),
        title: "Reduce measurable friction in the onboarding funnel",
        hypothesis:
          "If we remove confirmed friction and reliability issues while preserving the useful assessment, more eligible people will reach the first meaningful product experience and the paid offer.",
        successSignal:
          "Track 7-day sign-up-to-paid and paywall reach for eligible new consumer cohorts; report numerator, denominator, platform, and drop-off. Compare sequential cohorts rather than changing several things at once.",
        aiScope:
          "Analyze funnel events, investigate exits, implement fixes, instrument missing steps, write and run tests, and compare follow-up cohorts using approved product copy.",
        humanDecision:
          "Decide which assessment and product moments are essential; review any new wording and approve the release. Don’t trade away the value of the experience for an easier funnel.",
        confidence: "medium",
        status: "considering",
        owner: "Product + engineering",
      },
      {
        ...makeBet("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab7", consumer, clarity),
        title: "Make the paid offer easier to understand",
        hypothesis:
          "If the offer explains the benefits people just experienced, rather than introducing a new promise, more of the people who reach it will make an informed decision to subscribe.",
        successSignal:
          "Compare paywall-to-paid acceptance and 7-day conversion while keeping offer eligibility and observation windows consistent. Look at refunds and early cancellation as guardrails.",
        aiScope:
          "Audit the flow, organize already approved value propositions, build layout variants, add measurement and test checkout paths.",
        humanDecision:
          "Choose the truthful customer-facing promise and approve new copy. Pricing and offer decisions belong to the product owner.",
        confidence: "medium",
        status: "considering",
        owner: "Product + engineering",
      },
      {
        ...makeBet("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab8", work, habit),
        title: "Bring useful guidance into the tools people already use",
        hypothesis:
          "If people can access a relevant teammate insight near a meeting in Slack or Calendar, they're more likely to use it during an actual interaction and return when it is needed again.",
        successSignal:
          "Measure invitation-to-activation and repeated meeting-linked action use. Distinguish delivered notifications or opens from meaningful action use; keep Work and consumer cohorts separate.",
        aiScope:
          "Research the moment of use, implement the eligible integration and instrumentation, test opt-in pathways, and report measured usage without exposing private coaching conversations.",
        humanDecision:
          "Choose the useful moments and appropriate boundaries; approve the experience and employee privacy rules before rollout.",
        confidence: "low",
        status: "considering",
        owner: "Product + engineering",
      },
    ],
    ideas: [
      {
        ...makeIdea("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab9", consumer),
        title: "Explore how to make approved content easier to reuse",
        notes:
          "An example of a shared enabling idea: index existing approved copy and lessons before asking AI to create more. Decide whether it helps onboarding and progression, then promote it to a bet with an outcome and evidence. No commitment yet.",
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
