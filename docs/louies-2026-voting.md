# 2026 Louies voting

- Public ballot: `/events/louies/2026/vote`. Admin-only results: `/admin/louies/results`, linked from nominations. An admin-only preview at `/admin/louies/ballot-preview` renders the same form without saving votes.
- Closed by default. Enter approved finalists in `src/data/louiesBallot2026.ts` using existing award IDs; each open category needs at least two unique candidate IDs. Only set `votingApproved` when organizers approve opening. Removing an award from the ballot does not edit nominations. Keep IDs and candidates stable while accepting votes. Toggle false to close voting without removing results.
- Voters sign in with KYX’s existing email code, choose at most one finalist per award, may skip any award, and submit one ballot. A conditional DynamoDB write enforces one ballot per signed-in email across devices. The separate ballot partition stores the selections, submission time, and a keyed voter hash; no extra personal information appears in the results.
- Admin results show total ballots and per-finalist tallies. Nomination intake and Class President tallies remain separate. No changes to existing submissions.
