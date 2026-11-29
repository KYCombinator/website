const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const cache = new Map();
function load(file) {
  const filename = path.resolve(file);
  if (cache.has(filename)) return cache.get(filename);
  const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  const localRequire = name => name.startsWith('@/') ? load('src/' + name.slice(2) + '.ts') : name.startsWith('.') ? load(path.resolve(path.dirname(filename), name + '.ts')) : require(name);
  new Function('require', 'module', 'exports', source)(localRequire, module, module.exports);
  cache.set(filename, module.exports);
  return module.exports;
}
const { parseBallot, tallyBallots, votingOpen, ballotCategories, makeBallotDraft } = load('src/data/louiesBallot2026.ts');
if (!ballotCategories.length) assert.equal(votingOpen, false, 'An empty ballot cannot accept votes');
for (const c of ballotCategories) assert.equal(new Set(c.candidates.map(n => n.id)).size, c.candidates.length, 'Candidate IDs must be unique within an award');
const categories = [
  { id: 'bench', name: 'Bench', candidates: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }] },
  { id: 'patron', name: 'Patron', candidates: [{ id: 'c', name: 'C' }, { id: 'd', name: 'D' }] },
];
const a = { awardId: 'bench', candidateId: 'a' };
const b = { awardId: 'bench', candidateId: 'b' };
assert.deepEqual(parseBallot([a], categories), [a], 'Skipping other awards is allowed');
for (const bad of [null, {}, [], [null], [a, a], [a, b], [{ ...a, candidateId: 'c' }], [{ ...a, awardId: 'unknown' }]]) {
  assert.equal(parseBallot(bad, categories), null, 'Reject invalid or duplicate choices');
}
const tallies = tallyBallots([[a], [b], [a], [{ awardId: 'patron', candidateId: 'd' }]], categories);
assert.deepEqual(tallies.map(c => c.candidates.map(n => [n.id, n.votes])), [[['a', 2], ['b', 1]], [['d', 1], ['c', 0]]]);
const draft = makeBallotDraft([{ name: 'Submitted name', nominations: [
  { awardId: 'patron-saint', nominee: 'Example Patron' },
  { awardId: 'patron-saint', nominee: 'Example patron' },
  { awardId: 'highest-velocity', nominee: 'Example founder', organization: 'Example Company' },
  { awardId: 'favorite-founder', nominee: 'Me' },
]}]);
assert.equal(draft.categories.length, 3, 'Single-nominee awards are included in review');
assert.equal(draft.categories.find(c => c.id === 'patron-saint').candidates.length, 1);
assert.equal(draft.categories.find(c => c.id === 'highest-velocity').candidates[0].name, 'Example Company');
assert.equal(draft.needsReview, 1);
const React = require('react');
const render = require('react-dom/server').renderToStaticMarkup;
const Form = load('src/app/events/louies/2026/vote/BallotForm.tsx').default;
const markup = render(React.createElement(Form, { categories }));
assert(markup.includes('Submit ballot') && markup.includes('Skip this award'));
assert.equal((markup.match(/<select/g) || []).length, 2);
assert(!markup.includes('type="email"'), 'Do not ask for contact details on ballot');
assert(render(React.createElement(Form, { categories, preview: true })).includes('Try submitting'));
console.log('PASS: closed default, optional categories, valid and invalid votes, tallies, simple ballot and preview');
