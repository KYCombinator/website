const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const { randomUUID } = require("node:crypto");
const src = ts.transpileModule(
  fs.readFileSync("src/lib/productRoadmap.ts", "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const mod = { exports: {} };
new Function("require", "module", "exports", src)(require, mod, mod.exports);
const {
  roadmapSchema,
  blankRoadmap,
  exampleRoadmap,
  makeGoal,
  makeOutcome,
  makeProblem,
  makeBet,
  makeIdea,
  removeOutcome,
  removeProblem,
  removeGoal,
  timelineGroups,
  numberValue,
  goalGap,
  customerGap,
  driverNeed,
  impact,
  decisionReady,
  keptBets,
  publicRoadmap,
  agentBrief,
  nextWeek,
} = mod.exports;
assert(roadmapSchema.safeParse(blankRoadmap()).success);
const example = exampleRoadmap();
assert(roadmapSchema.safeParse(example).success);
assert(example.title.includes("Swell"));
assert(
  example.context.includes("invented") &&
    example.context.includes("ALL revenue"),
);
assert.equal(goalGap(example.goals[0]), 280000);
assert.equal(customerGap(example.goals[0]), 2334);
assert.equal(driverNeed(example.outcomes[0]), 2000);
assert.equal(driverNeed(example.outcomes[1]), 334);
assert.equal(impact(example, example.bets[0]), 60000);
assert.equal(impact(example, example.bets[1]), 30000);
assert.equal(impact(example, example.bets[2]), 18000);
assert.equal(keptBets(example).length, 3);
assert(!decisionReady(example, example.bets[3]));
assert.equal(numberValue(""), null);
assert.equal(numberValue("maybe 100"), null);
const view = publicRoadmap(example);
assert.equal(view.bets.length, 3);
assert(view.bets.every((b) => !b.aiScope && !b.humanDecision && !b.findings));
assert(!JSON.stringify(view).includes("decorative badge"));
assert(roadmapSchema.safeParse(view).success);
const brief = agentBrief(example, nextWeek());
assert(
  brief.includes("Make connection insights easier to share") &&
    brief.includes("Remove verified friction"),
);
assert(!brief.includes("Redesign a decorative badge animation"));
assert(!brief.includes("Follow up when"));
const goal = makeGoal(randomUUID()),
  outcome = makeOutcome(randomUUID(), goal.id),
  problem = makeProblem(randomUUID(), outcome.id),
  bet = makeBet(randomUUID(), outcome.id, problem.id),
  idea = makeIdea(randomUUID(), outcome.id);
assert.equal(bet.approval, "draft");
assert.equal(bet.status, "considering");
const model = {
  ...blankRoadmap(),
  goals: [goal],
  outcomes: [outcome],
  problems: [problem],
  bets: [bet],
  ideas: [idea],
};
assert(roadmapSchema.safeParse(model).success);
assert(!decisionReady(model, bet));
assert(
  !roadmapSchema.safeParse({
    ...model,
    bets: [{ ...bet, outcomeId: randomUUID() }],
  }).success,
);
assert(
  !roadmapSchema.safeParse({
    ...model,
    outcomes: [{ ...outcome, goalId: randomUUID() }],
  }).success,
);
assert(
  !roadmapSchema.safeParse({
    ...model,
    problems: [{ ...problem, outcomeId: randomUUID() }],
  }).success,
);
assert(
  !roadmapSchema.safeParse({ ...model, ideas: [{ ...idea, id: bet.id }] })
    .success,
);
assert(
  !roadmapSchema.safeParse({
    ...model,
    bets: [{ ...bet, targetDate: "2027-02-30" }],
  }).success,
);
assert(
  !roadmapSchema.safeParse({
    ...model,
    bets: [{ ...bet, hypothesis: "x".repeat(3001) }],
  }).success,
);
const removed = removeGoal(model, goal.id);
assert.equal(removed.goals.length, 0);
assert.equal(removed.outcomes.length, 0);
assert.equal(removed.bets[0].outcomeId, "");
assert.equal(removed.bets[0].approval, "draft");
assert(roadmapSchema.safeParse(removed).success);
assert.equal(removeProblem(model, problem.id).bets[0].problemId, "");
assert(roadmapSchema.safeParse(removeOutcome(model, outcome.id)).success);
assert.equal(timelineGroups(example).groups[nextWeek()].length, 2);
assert.equal(timelineGroups(example).unscheduled.length, 1);
const legacy = {
  version: 1,
  title: "Old draft",
  context: "",
  outcomes: [],
  problems: [],
  bets: [],
  ideas: [],
};
assert.equal(roadmapSchema.parse(legacy).goals.length, 0);
console.log(
  "PASS: goal gap, driver and feature impact, decision gating, cut exclusion, view-link redaction, weekly agent brief, linking, validation, deletion and legacy default support.",
);
