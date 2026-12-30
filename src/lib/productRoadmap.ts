import { z } from "zod";
const short = z.string().max(300),
  long = z.string().max(3000),
  id = z.string().uuid();
const optionalId = z.union([id, z.literal("")]).default("");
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
  "investigating",
  "active",
  "testing",
  "parked",
  "complete",
  "cut",
] as const;
export const statusLabels: Record<(typeof statuses)[number], string> = {
  considering: "To decide",
  investigating: "Investigate",
  active: "Keep / build",
  testing: "Testing",
  parked: "Parked",
  complete: "Complete",
  cut: "Cut",
};
const goalSchema = z.object({
  id,
  title: short,
  framework: z.enum(["OKR", "EOS", "Other"]),
  kind: z.enum(["revenue", "customers"]),
  metric: short,
  baseline: short,
  current: short.default(""),
  target: short,
  deadline: date,
  revenuePerCustomer: short,
  why: long,
});
const outcomeSchema = z.object({
  id,
  goalId: optionalId,
  title: short,
  description: long,
  metric: short,
  baseline: short,
  target: short,
  unit: short.default(""),
  direction: z.enum(["increase", "decrease"]).default("increase"),
  valuePerUnit: short.default(""),
  mathNote: long.default(""),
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
  outcomeId: optionalId,
  problemId: z.union([id, z.literal("")]),
  title: short,
  hypothesis: long,
  estimatedLift: short.default(""),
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
  cutReason: long.default(""),
});
const ideaSchema = z.object({
  id,
  outcomeId: optionalId,
  title: short,
  notes: long,
});
export const roadmapSchema = z
  .object({
    version: z.literal(1),
    title: short,
    context: long,
    goals: z.array(goalSchema).max(15).default([]),
    outcomes: z.array(outcomeSchema).max(40),
    problems: z.array(problemSchema).max(75),
    bets: z.array(betSchema).max(150),
    ideas: z.array(ideaSchema).max(100),
  })
  .superRefine((doc, ctx) => {
    const ids = [
      ...doc.goals,
      ...doc.outcomes,
      ...doc.problems,
      ...doc.bets,
      ...doc.ideas,
    ].map((x) => x.id);
    if (new Set(ids).size !== ids.length)
      ctx.addIssue({ code: "custom", message: "Duplicate item IDs." });
    const goalIds = new Set(doc.goals.map((g) => g.id)),
      outcomes = new Set(doc.outcomes.map((o) => o.id)),
      problems = new Map(doc.problems.map((p) => [p.id, p.outcomeId]));
    if (
      doc.outcomes.some((o) => o.goalId && !goalIds.has(o.goalId)) ||
      doc.problems.some((p) => !outcomes.has(p.outcomeId)) ||
      doc.bets.some(
        (b) =>
          (b.outcomeId && !outcomes.has(b.outcomeId)) ||
          (b.problemId && problems.get(b.problemId) !== b.outcomeId),
      ) ||
      doc.ideas.some((i) => i.outcomeId && !outcomes.has(i.outcomeId))
    )
      ctx.addIssue({
        code: "custom",
        message: "Invalid goal, driver or feature link.",
      });
  });
export type Roadmap = z.infer<typeof roadmapSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type Outcome = z.infer<typeof outcomeSchema>;
export type Problem = z.infer<typeof problemSchema>;
export type Bet = z.infer<typeof betSchema>;
export type Idea = z.infer<typeof ideaSchema>;
export const blankRoadmap = (): Roadmap => ({
  version: 1,
  title: "Untitled product roadmap",
  context: "",
  goals: [],
  outcomes: [],
  problems: [],
  bets: [],
  ideas: [],
});
export const makeGoal = (id: string): Goal => ({
  id,
  title: "",
  framework: "OKR",
  kind: "revenue",
  metric: "",
  baseline: "",
  current: "",
  target: "",
  deadline: "",
  revenuePerCustomer: "",
  why: "",
});
export const makeOutcome = (id: string, goalId = ""): Outcome => ({
  id,
  goalId,
  title: "",
  description: "",
  metric: "",
  baseline: "",
  target: "",
  unit: "",
  direction: "increase",
  valuePerUnit: "",
  mathNote: "",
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
export const makeBet = (id: string, outcomeId = "", problemId = ""): Bet => ({
  id,
  outcomeId,
  problemId,
  title: "",
  hypothesis: "",
  estimatedLift: "",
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
  cutReason: "",
});
export const makeIdea = (id: string, outcomeId = ""): Idea => ({
  id,
  outcomeId,
  title: "",
  notes: "",
});
// Parsing stays deliberately explicit. Blank/ambiguous values are not zero.
export function numberValue(value: string): number | null {
  const trimmed = value.trim();
  if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}
export function goalGap(g: Goal) {
  const base = numberValue(g.baseline) ?? numberValue(g.current),
    target = numberValue(g.target);
  if (base === null || target === null || base < 0 || target < 0) return null;
  return target - base;
}
export function customerGap(g: Goal) {
  const gap = goalGap(g),
    value = numberValue(g.revenuePerCustomer);
  return g.kind === "revenue" && gap !== null && value !== null && value > 0
    ? Math.ceil(Math.max(0, gap) / value)
    : null;
}
export function driverNeed(d: Outcome) {
  const base = numberValue(d.baseline),
    target = numberValue(d.target);
  return base === null || target === null
    ? null
    : d.direction === "increase"
      ? target - base
      : base - target;
}
export function getDriver(doc: Roadmap, b: Bet) {
  return doc.outcomes.find((d) => d.id === b.outcomeId);
}
export function getGoal(doc: Roadmap, b: Bet) {
  const d = getDriver(doc, b);
  return d ? doc.goals.find((g) => g.id === d.goalId) : undefined;
}
export function impact(doc: Roadmap, b: Bet) {
  const d = getDriver(doc, b),
    g = getGoal(doc, b),
    lift = numberValue(b.estimatedLift),
    per = d ? numberValue(d.valuePerUnit) : null;
  return g && lift !== null && lift > 0 && per !== null && per > 0
    ? lift * per
    : null;
}
export function decisionReady(doc: Roadmap, b: Bet) {
  const g = getGoal(doc, b),
    d = getDriver(doc, b);
  return Boolean(
    g &&
    d &&
    g.title.trim() &&
    g.metric.trim() &&
    g.deadline &&
    goalGap(g) !== null &&
    d.title.trim() &&
    d.metric.trim() &&
    d.unit.trim() &&
    (driverNeed(d) ?? 0) > 0 &&
    ((numberValue(d.valuePerUnit) ?? 0) > 0 || d.mathNote.trim()) &&
    b.title.trim() &&
    b.hypothesis.trim() &&
    b.successSignal.trim() &&
    b.confidence &&
    (numberValue(b.estimatedLift) ?? 0) > 0,
  );
}
export function keptBets(doc: Roadmap) {
  return doc.bets.filter(
    (b) =>
      b.approval === "approved" &&
      ["active", "testing", "complete"].includes(b.status) &&
      decisionReady(doc, b),
  );
}
// Material assumptions define the measurement, horizon, quantity or causal math.
// Display labels and optional evidence notes are cosmetic. Equivalent numeric
// formatting and whitespace do not require reapproval.
const normalizedText = (value: string) => value.trim().replace(/\s+/g, " ");
const normalizedNumber = (value: string) => numberValue(value) ?? normalizedText(value);
function materialGoal(g: Goal) {
  return JSON.stringify([g.kind, normalizedText(g.metric), normalizedNumber(g.baseline),
    normalizedNumber(g.current), normalizedNumber(g.target), g.deadline,
    normalizedNumber(g.revenuePerCustomer), normalizedText(g.why)]);
}
function materialDriver(d: Outcome) {
  return JSON.stringify([d.goalId, normalizedText(d.metric), normalizedNumber(d.baseline),
    normalizedNumber(d.target), normalizedText(d.unit), d.direction,
    normalizedNumber(d.valuePerUnit), normalizedText(d.mathNote)]);
}
function invalidateDependent(doc: Roadmap, affected: (b: Bet) => boolean): Roadmap {
  return {
    ...doc,
    bets: doc.bets.map((b) =>
      affected(b) && b.approval === "approved"
        ? { ...b, approval: "draft", status: "considering" }
        : b,
    ),
  };
}
export function reviseGoal(doc: Roadmap, id: string, patch: Partial<Goal>): Roadmap {
  const original = doc.goals.find((g) => g.id === id);
  if (!original) return doc;
  const updated = { ...original, ...patch };
  const next = { ...doc, goals: doc.goals.map((g) => g.id === id ? updated : g) };
  return materialGoal(original) === materialGoal(updated)
    ? next
    : invalidateDependent(next, (b) => getDriver(doc, b)?.goalId === id);
}
export function reviseDriver(doc: Roadmap, id: string, patch: Partial<Outcome>): Roadmap {
  const original = doc.outcomes.find((d) => d.id === id);
  if (!original) return doc;
  const updated = { ...original, ...patch };
  const next = { ...doc, outcomes: doc.outcomes.map((d) => d.id === id ? updated : d) };
  return materialDriver(original) === materialDriver(updated)
    ? next
    : invalidateDependent(next, (b) => b.outcomeId === id);
}
// Deliberate goal-local lanes. Week rollover never promotes a bet automatically.
// Historic completed work stays in monthly progress, not in Next.
export function weeklyLanes(doc: Roadmap, week: string, goalId?: string) {
  const bets = doc.bets.filter((b) => goalId === undefined || (getGoal(doc, b)?.id ?? "") === goalId);
  const kept = new Set(keptBets(doc).map((b) => b.id));
  const thisWeek = bets.filter((b) => kept.has(b.id) && b.targetDate === week);
  const available = bets.filter((b) => !thisWeek.includes(b) &&
    !["cut", "parked", "complete"].includes(b.status));
  const confidence = { high: 3, medium: 2, low: 1, "": 0 };
  const next = available.filter((b) => decisionReady(doc, b))
    .sort((a, b) => {
      const ai = impact(doc, a), bi = impact(doc, b);
      if (getGoal(doc, a)?.id === getGoal(doc, b)?.id) {
        if (ai !== null && bi !== null) return bi - ai || confidence[b.confidence] - confidence[a.confidence];
        if (ai !== null || bi !== null) return ai !== null ? -1 : 1;
      }
      return confidence[b.confidence] - confidence[a.confidence];
    });
  return {
    thisWeek,
    next,
    backlog: available.filter((b) => !next.includes(b)),
    cut: bets.filter((b) => ["cut", "parked"].includes(b.status)),
  };
}
export function selectedRoadmapBets(doc: Roadmap, week = weekOf()) {
  return keptBets(doc).filter((b) => b.status === "complete" || b.targetDate === week);
}
export function removeOutcome(doc: Roadmap, id: string): Roadmap {
  return {
    ...doc,
    outcomes: doc.outcomes.filter((o) => o.id !== id),
    problems: doc.problems.filter((p) => p.outcomeId !== id),
    bets: doc.bets.map((b) =>
      b.outcomeId === id
        ? {
            ...b,
            outcomeId: "",
            problemId: "",
            approval: "draft",
            status: b.status === "cut" ? "cut" : "considering",
          }
        : b,
    ),
    ideas: doc.ideas.map((i) =>
      i.outcomeId === id ? { ...i, outcomeId: "" } : i,
    ),
  };
}
export function removeGoal(doc: Roadmap, id: string): Roadmap {
  const removed = doc.outcomes.filter((d) => d.goalId === id).map((d) => d.id);
  let next = { ...doc, goals: doc.goals.filter((g) => g.id !== id) };
  for (const d of removed) next = removeOutcome(next, d);
  return next;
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
  const groups: Record<string, Bet[]> = {};
  const kept = keptBets(doc).filter((b) => b.status !== "complete");
  for (const b of kept
    .filter((b) => b.targetDate)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate)))
    (groups[b.targetDate] ??= []).push(b);
  return { groups, unscheduled: kept.filter((b) => !b.targetDate) };
}
// Match Harriet's Louisville operating week: Monday 4 a.m. US Eastern.
// A single clock keeps living-copy reads, exports and browser selections in
// agreement even when a server runs on UTC or a founder travels.
const weekFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", year: "numeric", month: "2-digit",
  day: "2-digit", hour: "2-digit", hourCycle: "h23",
});
export function weekOf(date = new Date()) {
  const parts: Record<string, string> = {};
  for (const part of weekFormatter.formatToParts(date)) parts[part.type] = part.value;
  const day = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  if (Number(parts.hour) < 4) day.setUTCDate(day.getUTCDate() - 1);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}
export function nextWeek(date = new Date()) {
  const next = new Date(weekOf(date) + "T00:00:00Z");
  next.setUTCDate(next.getUTCDate() + 7);
  return next.toISOString().slice(0, 10);
}
export function agentBrief(doc: Roadmap, week: string) {
  const bets = keptBets(doc).filter(
    (b) => b.targetDate === week && b.status !== "complete",
  );
  const lines = [
    `# ${doc.title || "Roadmap"} — execution week of ${week}`,
    doc.context,
    "Only execute selected bets for this week. The long-term company goal stays stable; revise the weekly bets based on evidence. Respect human decisions and review boundaries.",
    "",
  ];
  for (const b of bets) {
    const d = getDriver(doc, b)!,
      g = getGoal(doc, b)!;
    const dollar = impact(doc, b);
    lines.push(
      `## ${b.title}`,
      `Mode: ${statusLabels[b.status]}`,
      `Company goal: ${g.title}; ${g.metric}: ${g.baseline || g.current || "baseline not set"} → ${g.target || "target not set"}${g.deadline ? " by " + g.deadline : ""}`,
      `Business driver: ${d.title} (${d.baseline || "baseline not set"} → ${d.target || "target not set"} ${d.unit})`,
      `Hypothesis: ${b.hypothesis}`,
      `Estimated lift: ${b.estimatedLift} ${d.unit} (${d.direction}); confidence: ${b.confidence}${dollar === null ? "" : `; illustrative/estimated goal contribution: ${dollar.toLocaleString("en-US")}`}`,
      `Success signal: ${b.successSignal}`,
      `Execution scope: ${b.aiScope || "Investigate, propose the smallest changes and validate before seeking approval."}`,
      `Human decisions / review: ${b.humanDecision || "Confirm any product, copy, data, spend or release decision with the owner."}`,
      `Owner: ${b.owner || "Unassigned"}`,
      `Evidence review: ${b.reviewDate || "End of execution week"}`,
      "",
    );
  }
  return lines.join("\n");
}
// Real product strategy as a teaching example. All monetary figures, counts,
// estimates, confidence and scheduling are illustrative, not Swell performance.
export function exampleRoadmap(): Roadmap {
  const g = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab1",
    acq = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab2",
    ret = "15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab3";
  const week = weekOf();
  return {
    ...blankRoadmap(),
    title: "Swell · Example founder roadmap",
    context:
      "Swell helps people understand their patterns and change what gets in the way of their relationships. The product concepts here reflect Swell’s real direction. ALL revenue, customer counts, estimates, targets, confidence and dates are invented solely to demonstrate this tool. This is not Swell’s actual performance, forecast or commitments.",
    goals: [
      {
        ...makeGoal(g),
        title: "Reach $1M in annual recurring revenue",
        metric: "ARR ($)",
        baseline: "720000",
        current: "600000",
        target: "1000000",
        deadline: "2027-12-31",
        revenuePerCustomer: "120",
        why: "Illustrative forecast without new bets: 5,000 paying customers today, plus 2,000 new subscribers still active at year-end, minus 1,000 lost customers = 6,000 × $120 annual revenue = $720k ARR. The goal needs about 2,334 more active subscribers than that forecast.",
      },
    ],
    outcomes: [
      {
        ...makeOutcome(acq, g),
        title: "Acquire more paying subscribers who stick",
        metric: "New paying subscribers still active at year-end",
        baseline: "2000",
        target: "4000",
        unit: "active paying subscribers",
        valuePerUnit: "120",
        mathNote:
          "Illustrative $120 ARR per incremental subscriber still active at the target date; count users once across sharing and onboarding bets.",
        approval: "approved",
      },
      {
        ...makeOutcome(ret, g),
        title: "Retain more existing subscribers",
        metric: "Existing subscribers lost by year-end",
        baseline: "1000",
        target: "666",
        unit: "subscriber losses",
        direction: "decrease",
        valuePerUnit: "120",
        mathNote:
          "Illustrative $120 ARR per existing subscriber retained. Keep existing and new subscriber cohorts distinct.",
        approval: "approved",
      },
    ],
    bets: [
      {
        ...makeBet("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab4", acq),
        title: "Make connection insights easier to share",
        hypothesis:
          "If users can share a useful relationship insight, more recipients will discover Swell and some will become paying subscribers who stay.",
        estimatedLift: "500",
        successSignal:
          "Measure attributed referral sign-ups, paid conversion, repeat retention, and incremental active subscribers. Avoid counting the same user twice.",
        confidence: "low",
        approval: "approved",
        status: "active",
        targetDate: week,
        aiScope:
          "Audit existing sharing and link handling, propose one share flow, implement the approved version, instrument referral attribution and test the full path.",
        humanDecision:
          "Approve what is shared and how privacy is protected; review copy and release.",
        owner: "Agent: product engineering",
      },
      {
        ...makeBet("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab5", acq),
        title: "Remove verified friction before the paid offer",
        hypothesis:
          "If fewer eligible users drop out before experiencing Swell’s value, more will reach the offer and become paying subscribers.",
        estimatedLift: "250",
        successSignal:
          "Compare eligible 7-day sign-up-to-paid conversion and retained paid users with raw counts and cohort windows.",
        confidence: "medium",
        approval: "approved",
        status: "testing",
        targetDate: week,
        aiScope:
          "Inspect funnel events, identify and repair one proven blocker, instrument and test affected screens.",
        humanDecision:
          "Protect essential assessment and product moments; approve new copy and release.",
        owner: "Agent: funnel investigation",
      },
      {
        ...makeBet("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab6", ret),
        title: "Follow up when a real-life conversation matters",
        hypothesis:
          "With consent, a timely coach check-in after a real event might make Swell more useful at the moment it matters, reducing subscriber churn.",
        estimatedLift: "150",
        successSignal:
          "Measure opt-in, helpful follow-up use and retention in the existing subscriber cohort, not notification opens alone.",
        confidence: "medium",
        approval: "draft",
        status: "considering",
        aiScope:
          "Prototype opt-in check-ins, preserve conversation context, implement instrumentation and quiet notification handling.",
        humanDecision:
          "Define timing, privacy and content boundaries; approve rollout.",
        owner: "Product + agent",
      },
      {
        ...makeBet("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab7"),
        title: "Redesign a decorative badge animation",
        hypothesis: "It might look nicer.",
        status: "cut",
        cutReason:
          "Illustrative cut: no credible link to acquisition or retention. Do not spend time on it.",
      },
    ],
    ideas: [
      {
        ...makeIdea("15b3c738-3f5b-4b04-8d2a-5b4b4bda8ab8", ret),
        title: "Give people a playful daily reason to return",
        notes: "Unprioritized concept: investigate the return loop before estimating the retention effect.",
      },
    ],
    problems: [],
  };
}
// A view link exposes only the deliberate roadmap, not the founder's cut list,
// scratch research or implementation notes. Agent briefs are exported by editors.
export function publicRoadmap(doc: Roadmap): Roadmap {
  const bets = selectedRoadmapBets(doc).map((b) => ({
    ...b,
    problemId: "",
    aiScope: "",
    humanDecision: "",
    findings: "",
    cutReason: "",
  }));
  return {
    ...doc,
    outcomes: doc.outcomes
      .filter((d) => doc.goals.some((g) => g.id === d.goalId))
      .map((d) => ({ ...d, description: "" })),
    problems: [],
    ideas: [],
    bets,
  };
}
