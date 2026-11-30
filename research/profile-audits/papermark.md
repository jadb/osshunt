> Temporary paths normalized; local setup omitted.

# Papermark research audit
Checked 2026-11-30. Public primary sources only; facts separated from assessments.

## Chronological research actions
1. `gh search repos "docsend alternative"` and related queries; candidates: papermark/papermark, coneshare/coneshare, hashdocs/hashdocs, alanagoyal/docbase, MurrayCMY/sendfolio.
2. `python3 scripts/capture-github.py --out research/github papermark/papermark ...` pinned HEAD ed19717ec02a1ac79aecf5569159aa9d2d869312 (committed 2026-08-28). GitHub license detection returned NOASSERTION; read LICENSE text: AGPLv3 outside ee and app/(ee), Commercial License inside.
3. `rsx analyze papermark/papermark --mode quick --json` (with a token after a first unauthenticated rate-limit failure): overall 5.5/10, balanced policy passed. Retained in research/rsx.
4. Read README, ee/README.md, ee/LICENSE.md, .env.example, the ee directory listings and ee/limits/constants.ts. ee README lists Data Rooms, Q&A Conversations and Advanced Permissions as Enterprise Edition features; free plan limits (1 user, 50 links, 50 documents, 0 data rooms) are defined inside ee. Code search shows non-ee UI components import ee modules.
5. Read pricing page (EUR plans) and Enterprise page: self-hosting is an Enterprise feature; managed self-hosting only there. About page: no founding or funding details. Open-source page returned 404.
6. Latest GitHub release v0.22.0 dates from 2025-12-06; commits continue through 2026-08-28 and issues were updated 2026-11-29. Release cadence and the three-month commit gap noted, not interpreted as abandonment.

## Source review and decisions
- Tier C: the daily virtual-data-room workflow (data rooms, Q&A, advanced permissions) and plan limits sit in commercially licensed ee code, and production use needs an Enterprise subscription. OSI status describes the AGPL core only.
- hostedOffer true (hosted plans). One-click install: none found.
- Funding, ownership, founders unknown.
- Mappings: docsend and digify to Papermark are partial. Datasite and Ansarada are not mapped to Papermark because their data-room workflow depends on the commercial ee code.
