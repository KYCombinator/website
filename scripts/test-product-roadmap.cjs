const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const { randomUUID } = require("node:crypto");
// Same lightweight TS loader used by the site's existing tests. The model is
// pure; no AWS credentials or live table are needed to test it.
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
  makeOutcome,
  makeProblem,
  makeBet,
  makeIdea,
  removeOutcome,
  removeProblem,
  timelineGroups,
} = mod.exports;
assert(roadmapSchema.safeParse(blankRoadmap()).success);
const example = exampleRoadmap();
assert(roadmapSchema.safeParse(example).success);
assert(example.title.includes("Swell"));
assert(
  example.context.includes("ALL metrics") &&
    example.context.includes("invented"),
);
assert(
  example.outcomes.every(
    (o) =>
      o.baseline.startsWith("ILLUSTRATIVE:") &&
      o.target.startsWith("ILLUSTRATIVE:"),
  ),
);
assert(example.problems.every((p) => p.evidence.startsWith("ILLUSTRATIVE:")));
const outcome = makeOutcome(randomUUID()),
  problem = makeProblem(randomUUID(), outcome.id),
  bet = makeBet(randomUUID(), outcome.id, problem.id),
  idea = makeIdea(randomUUID(), outcome.id);
assert.equal(outcome.approval, "draft");
assert.equal(bet.approval, "draft");
assert.equal(bet.status, "considering");
const model = {
  ...blankRoadmap(),
  outcomes: [outcome],
  problems: [problem],
  bets: [bet],
  ideas: [idea],
};
assert(roadmapSchema.safeParse(model).success);
assert(
  !roadmapSchema.safeParse({
    ...model,
    bets: [{ ...bet, outcomeId: randomUUID() }],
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
const deleted = removeOutcome(model, outcome.id);
assert.equal(deleted.outcomes.length, 0);
assert.equal(deleted.bets.length, 0);
assert.equal(deleted.problems.length, 0);
assert.equal(deleted.ideas[0].outcomeId, "");
assert(roadmapSchema.safeParse(deleted).success);
const unlink = removeProblem(model, problem.id);
assert.equal(unlink.bets[0].problemId, "");
assert(roadmapSchema.safeParse(unlink).success);
const plan = {
  ...model,
  bets: [
    { ...bet, targetDate: "2027-02-01" },
    {
      ...makeBet(randomUUID(), outcome.id),
      targetDate: "2027-02-02",
      status: "parked",
    },
    {
      ...makeBet(randomUUID(), outcome.id),
      targetDate: "2027-01-15",
      status: "active",
    },
    { ...makeBet(randomUUID(), outcome.id), status: "testing" },
  ],
};
const groups = timelineGroups(plan);
assert.deepEqual(Object.keys(groups.groups), ["2027-01", "2027-02"]);
assert.equal(groups.groups["2027-02"].length, 1);
assert.equal(groups.unscheduled.length, 1);
console.log(
  "PASS: blank/demo model, draft defaults, relationship invariants, date and length validation, deletion, timeline filtering.",
);
