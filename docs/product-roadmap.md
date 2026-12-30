# KYX outcome-led product roadmap

Entry point: `/startuptools/roadmap`, linked from the Startup Tools page and footer. The method follows an outcome-led structure (outcomes, problems, hypotheses/bets, idea inbox, timeline, review dates, and explicit human approval), generalized for founders. The optional teaching example is based on Swell’s real outcome-led product strategy, with clearly invented metrics, illustrative evidence and targets. It is not a current roadmap, forecast or company performance report; no live data is seeded.

## Using the tool

- Draft in the browser without an account; the unsaved scratch roadmap is stored only in that browser. Choose **Save living copy** to store it on KYX. No server record is created merely by opening the page.
- The view link is an unlisted read capability; the edit link contains a separate random edit capability. Keep the latter private. Anyone holding the view link can read the roadmap; anyone holding the edit link can change or delete it. Do not place confidential secrets in a roadmap. The server stores only a hash of the edit capability. Both link parts are URL fragments (not sent as a path or query string).
- Autosave uses a 1.1-second debounce. A clean open copy refreshes every eight seconds. Updates use an atomic revision condition, so simultaneous edits cannot silently overwrite each other. If a conflict occurs, the local draft stays intact: export it, save a separate copy, or explicitly load the current revision. This is near-live shared editing, not character-level collaborative text editing.
- **Export PDF** opens the browser's print dialog with a print-specific version showing all outcomes, problems, bets and ideas (not only the active tab). Choose Save as PDF. Edit/view links are deliberately not included in the report.
- The tool records AI scope, human review and evidence; it does not run AI jobs, integrate with private company data or deploy anything.

## Storage and rollout

The isolated `PRODUCT_ROADMAP` and `PRODUCT_ROADMAP_LIMIT` partition keys use the existing SST-linked Gallery DynamoDB table and no new paid service or resource. The API caps each submission at 120 KB and caps anonymous new copies globally and per client per UTC day. It returns no-store responses, validates fields and relationships, never enumerates roadmaps, and conditionally writes or deletes only with the edit capability and matching revision. Capability access is not account-level authorization. Production credentials/table are not used in local tests.

Run `npm run test:roadmap`, `npm run test:louies`, and `npx tsc --noEmit`. Before production deployment, use the existing dev stage to verify a synthetic create/read, view-only permissions, cross-browser autosave, version collision, PDF and delete. No additional infrastructure migration is needed. Before public launch, review whether privacy disclosures cover voluntary roadmap storage and retention/deletion, and ensure the site's existing CDN does not cache the POST endpoint. Do not include live metrics, customer data or other private company content in the teaching example. For heavily used/shared workspaces, future improvements could include verified accounts, capability rotation, per-document rate controls and revision history.
