# KYX startup product roadmap

Entry point: `/startuptools/roadmap`, linked from Startup Tools and the footer. Designed for startups with agentic execution, rather than long-range feature commitments.

## Method

1. Enter company goals (OKRs, EOS, or another framework) in revenue/customer units with a baseline forecast, optional current actual, target, and deadline. A gap is the difference from the entered baseline forecast, or current if no baseline is entered. Only compare matching units and periods. For revenue goals, optionally enter revenue per active customer in the same measurement period.
2. Define driver metrics (acquisition, conversion, retention, monetization) and the amount each must increase or decrease. An explicit conversion into the goal expresses expected contribution per unit; state the assumptions. No automatic addition of overlapping estimates.
3. The default **Weekly** board matches the simplified Harriet workflow. Each goal has three lanes: **This Week** (explicitly kept for the current calendar week, including distinct completed work; the week starts Monday at 4 a.m. US Eastern, matching Harriet), **Next** (evaluable candidates ranked by estimated impact within the goal or confidence), and **Idea Backlog** (unprioritized, ungated or unlinked ideas). There are no promised dates for Next. Unfinished work or outdated approvals remain candidates for reconsideration, never automatic commitments.
4. Use one compact editor: What will we build or try? What metric will it move and by how much? How will we know? A causal hypothesis and confidence support the decision. Keep commits the bet to the current week only; Investigate keeps it uncommitted; Cut keeps the record recoverable in a collapsed drawer. Problems, evidence and agent scope are supporting details, not required planning layers.
5. Material changes to goal or linked driver assumptions reset dependent approvals to draft; ownership, scope, reasoning, evidence and the previous week are retained. Cosmetic labels, framework, evidence notes and equivalent number formats do not reset them. The founder must explicitly Keep again before the bet enters execution.
6. **Monthly · Goal progress** is a shareable snapshot of the entered metrics, goal gap, current approved selection and approved completed work, not a timeline or inferred monthly performance series. Copy or download the current weekly agent brief to execute approved, unfinished bets. It contains the company goal, driver, estimate, measure, owner, agent scope, human decisions and evidence review. The KYX tool itself does not launch agents or authorize production changes.

The teaching example uses recognizable Swell product directions with explicitly invented business goals, revenue, customer counts, targets, confidence, estimated lift and execution dates. It is not reporting Swell actuals or commitments. No live company data is seeded.

## Persistence, sharing and export

- Draft in the browser without an account. Unsaved scratch data stays in that browser. **Save living copy** stores it on KYX only after explicit action.
- The unique view link is an unlisted read capability exposing the selected roadmap: goals, linked drivers, current explicitly selected bets and approved completed work. It excludes Next, Idea Backlog and cut/draft feature ideas, private investigation notes, detailed agent scope and human-review notes. The separate edit capability grants full planning access, changes and deletion. Keep edit links private and do not store confidential secrets. Edit capabilities are hashed server-side; both link parts are URL fragments.
- Autosave uses a 1.1-second debounce. A clean open copy refreshes every eight seconds. Atomic revisions prevent silent overwrites; on conflict preserve unsaved work and offer a separate copy, PDF, or explicit reload. This is near-live editing, not character-level coauthoring.
- **Export PDF** opens a print-specific document of the selected roadmap, not scratch/cut ideas. Edit and view links are excluded. Use the weekly Markdown brief for agent work.

## Storage and rollout

Isolated `PRODUCT_ROADMAP` and `PRODUCT_ROADMAP_LIMIT` partition keys use the existing SST-linked Gallery DynamoDB table. No new paid service or resource. POST requests have a 120 KB limit; new anonymous copies have global/per-client daily caps. No list endpoint; no-store responses; capability/revision-gated writes/deletes; legacy draft defaults are parsed on read. Review privacy disclosures before public launch and verify CDN behavior in dev. For production-scale collaboration, consider account authorization, capability rotation, rate controls and revision history.

Run `npm run test:roadmap`, `npm run test:louies`, and `npx tsc --noEmit`. Before launch, smoke-test dev synthetic create/read, view-only redaction, stale revision handling, weekly brief, PDF and deletion. Test a previous week and material goal/driver edits: no execution or investor export until the founder keeps the bet again. No migration beyond existing linked storage.


### Optional local browser regression

`scripts/test-product-roadmap-browser.cjs` exercises the real route, visual lanes, explicit selection, material/cosmetic approval changes, retained metadata, download, read capability redaction, PDF and mobile width. It requires Playwright and a locally configured, disposable DynamoDB-compatible table with partition key `pk` and sort key `sk`, both strings. Run the Next dev server with `GALLERY_TABLE` pointed at that fixture, `AWS_ENDPOINT_URL_DYNAMODB` set to the local emulator endpoint, fake local AWS credentials, and port 3017. Install Playwright separately (e.g. `npm install --no-save playwright`, then `npx playwright install chromium`), and run `KYX_TEST_ISOLATED_FIXTURE=1 node scripts/test-product-roadmap-browser.cjs`. The browser test is deliberately loopback-only. Optional `KYX_TEST_BASE_URL` changes the loopback port, and `KYX_TEST_CHROMIUM_PATH` chooses an installed Chromium. Do not run with live AWS credentials or a production table.
