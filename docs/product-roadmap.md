# KYX startup product roadmap

Entry point: `/startuptools/roadmap`, linked from Startup Tools and the footer. Designed for startups with agentic execution, rather than long-range feature commitments.

## Method

1. Enter real company goals (OKRs, EOS, or another framework) in revenue/customer units with a baseline forecast, target, and deadline. For revenue goals, optionally enter the revenue per active customer in the same measurement period to work backwards from the gap.
2. Define business drivers (acquisition, conversion, retention, monetization, etc.) and the amount each must increase or decrease. An optional explicit conversion into the company goal expresses the expected contribution per unit; state the assumptions. No automatic addition of overlapping estimates.
3. Paste the feature list into planning and challenge every candidate: which driver will it nudge, by how much, why, with what confidence, and how will you know? Keep only credible quantified bets. Cut or defer the others. Problems and evidence are optional supporting notes, not a required planning layer.
4. The selected roadmap is a separate presentation view for investors and teams, not a duplicate ticket list. The stable goal can have a long time horizon; assign the selected feature bets to a rolling weekly execution queue and revisit them as evidence changes.
5. Copy or download a weekly Markdown agent execution brief containing goal, driver, hypothesis, estimated lift, success signal, owner, agent scope, human decisions and evidence review date. It is intentionally transportable into agent tools; the KYX tool itself does not launch agents or authorize production changes.

The teaching example uses recognizable Swell product directions with explicitly invented business goals, revenue, customer counts, targets, confidence, estimated lift and execution dates. It is not reporting Swell actuals or commitments. No live company data is seeded.

## Persistence, sharing and export

- Draft in the browser without an account. Unsaved scratch data stays in that browser. **Save living copy** stores it on KYX only after explicit action.
- The unique view link is an unlisted read capability exposing the selected roadmap: goals, linked drivers, kept bets and weekly schedule. It excludes cut/draft feature ideas, private investigation notes, detailed agent scope and human-review notes. The separate edit capability grants full planning access, changes and deletion. Keep edit links private and do not store confidential secrets. Edit capabilities are hashed server-side; both link parts are URL fragments.
- Autosave uses a 1.1-second debounce. A clean open copy refreshes every eight seconds. Atomic revisions prevent silent overwrites; on conflict preserve unsaved work and offer a separate copy, PDF, or explicit reload. This is near-live editing, not character-level coauthoring.
- **Export PDF** opens a print-specific document of the selected roadmap, not scratch/cut ideas. Edit and view links are excluded. Use the weekly Markdown brief for agent work.

## Storage and rollout

Isolated `PRODUCT_ROADMAP` and `PRODUCT_ROADMAP_LIMIT` partition keys use the existing SST-linked Gallery DynamoDB table. No new paid service or resource. POST requests have a 120 KB limit; new anonymous copies have global/per-client daily caps. No list endpoint; no-store responses; capability/revision-gated writes/deletes; legacy draft defaults are parsed on read. Review privacy disclosures before public launch and verify CDN behavior in dev. For production-scale collaboration, consider account authorization, capability rotation, rate controls and revision history.

Run `npm run test:roadmap`, `npm run test:louies`, and `npx tsc --noEmit`. Before launch, smoke-test dev synthetic create/read, view-only redaction, stale revision handling, weekly brief, PDF and deletion. No migration beyond existing linked storage.
