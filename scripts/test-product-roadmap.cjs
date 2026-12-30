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
  weekOf,
  nextWeek,
  weeklyLanes,
  selectedRoadmapBets,
  reviseGoal,
  reviseDriver,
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
assert.equal(keptBets(example).length, 2);
assert(!decisionReady(example, example.bets[3]));
assert.equal(numberValue(""), null);
assert.equal(numberValue("maybe 100"), null);
const view = publicRoadmap(example);
assert.equal(view.bets.length, 2);
assert(view.bets.every((b) => !b.aiScope && !b.humanDecision && !b.findings));
assert(!JSON.stringify(view).includes("decorative badge"));
assert(roadmapSchema.safeParse(view).success);
const currentWeek = weekOf();
assert.equal(weekOf(new Date('2027-01-04T08:59:59Z')), '2026-12-28');
assert.equal(weekOf(new Date('2027-01-04T09:00:00Z')), '2027-01-04');
assert.equal(weekOf(new Date('2027-06-07T07:59:59Z')), '2027-05-31');
assert.equal(weekOf(new Date('2027-06-07T08:00:00Z')), '2027-06-07');
const brief = agentBrief(example, currentWeek);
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
const lane = weeklyLanes(example, currentWeek, example.goals[0].id);
assert.deepEqual(lane.thisWeek.map(b => b.id), example.bets.slice(0, 2).map(b => b.id));
assert.deepEqual(lane.next.map(b => b.id), [example.bets[2].id]);
assert.equal(lane.cut.length, 0);
assert.equal(weeklyLanes(example, currentWeek, "").cut.length, 1);
assert.equal(example.ideas.length, 1);
assert.equal(weeklyLanes(example, nextWeek()).thisWeek.length, 0);
assert.equal(weeklyLanes(example, nextWeek()).next.length, 3);
assert.equal(agentBrief(example, nextWeek()).includes(example.bets[0].title), false);
assert.equal(selectedRoadmapBets(example, nextWeek()).length, 0);
assert.equal(timelineGroups(example).groups[currentWeek].length, 2);
const remaining = {...example, bets: example.bets.map((b, i) => i < 2 ? {...b, targetDate: ""} : b)};
assert.deepEqual(weeklyLanes(remaining, currentWeek, example.goals[0].id).next.map(b => b.id),
  [example.bets[0].id, example.bets[1].id, example.bets[2].id]);
const unready = reviseDriver(example, example.outcomes[0].id, {metric: ""});
assert.equal(weeklyLanes(unready, currentWeek, example.goals[0].id).backlog.length, 2);
const approved = {...example, bets: example.bets.map((b, i) =>
  i === 2 ? {...b, status:"active", approval:"approved", targetDate:currentWeek} : b)};
const changedDriver = reviseDriver(approved, approved.outcomes[0].id, {valuePerUnit:"72"});
assert.deepEqual(changedDriver.bets.slice(0,2).map(b=>b.approval), ["draft","draft"]);
assert.equal(changedDriver.bets[2].approval, "approved");
assert.equal(changedDriver.bets[0].status, "considering");
for (const k of ["targetDate","owner","aiScope","humanDecision","hypothesis","successSignal","estimatedLift"])
  assert.equal(changedDriver.bets[0][k], approved.bets[0][k], k + " preserved");
assert.equal(publicRoadmap(changedDriver).bets.length, 1);
assert(!agentBrief(changedDriver, currentWeek).includes(approved.bets[0].title));
assert.equal(weeklyLanes(changedDriver, currentWeek).next.length, 2);
const changedGoal = reviseGoal(approved, approved.goals[0].id, {target:"2000000"});
assert.equal(publicRoadmap(changedGoal).bets.length, 0);
assert.equal(selectedRoadmapBets(changedGoal, currentWeek).length, 0);
assert(!agentBrief(changedGoal, currentWeek).includes(approved.bets[0].title));
assert.equal(changedGoal.bets[0].targetDate, currentWeek);
assert.equal(roadmapSchema.safeParse(changedGoal).success, true);
const cosmeticGoal = reviseGoal(approved, approved.goals[0].id, {title:"Renamed", framework:"EOS", baseline:"720000.00"});
const cosmeticDriver = reviseDriver(cosmeticGoal, approved.outcomes[0].id, {title:"Renamed driver", description:"Notes only", valuePerUnit:"120.00"});
assert.equal(selectedRoadmapBets(cosmeticDriver,currentWeek).length, 3);
const reKept = {...changedDriver, bets: changedDriver.bets.map((b, i) => i === 0 ? {...b, approval:"approved", status:"active", targetDate:currentWeek} : b)};
assert.equal(selectedRoadmapBets(reKept,currentWeek).length, 2);
assert(agentBrief(reKept,currentWeek).includes(approved.bets[0].title));
const done = {...example,bets:example.bets.map((b,i)=>i===0?{...b,status:"complete"}:b)};
assert(weeklyLanes(done,currentWeek).thisWeek.some(b=>b.status==="complete"));
assert(!agentBrief(done,currentWeek).includes(example.bets[0].title));
assert(selectedRoadmapBets(done,nextWeek()).some(b=>b.status==="complete"));
const investigating = {...example,bets:example.bets.map((b,i)=>i===2?{...b,status:"investigating"}:b)};
assert.equal(weeklyLanes(investigating,currentWeek).next[0].status,"investigating");
assert.equal(goalGap({...example.goals[0],baseline:"",current:"600000"}),400000);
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
  "PASS: goal gap, gate/ranking, explicit weekly selection, no carryover, approval invalidation, retained decision metadata, cosmetic edits, reapproval, cut exclusion, selected redaction, weekly brief, linking, validation, deletion and legacy defaults.",
);
