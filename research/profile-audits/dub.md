> Temporary paths normalized; local setup omitted.

# dub research audit
Checked 2026-11-30. Public primary sources only; facts separated from assessments.

## Chronological research actions
1. gh api repos/dubinc/dub: resolves to dubinc/dub.link (renamed); captured with scripts/capture-github.py, pinned HEAD 6b463b4. No GitHub releases (404 treated as evidence, not abandonment); commits through 2026-10-26, README commit 2026-10-26 and a commit titled Simplify Dub that deleted about 373,000 lines.
2. Read LICENSE.md, apps/web/app/(ee)/LICENSE.md and README, and the (ee) tree listing: conversion tracking (track, events, customers), Stripe, Shopify, HubSpot, Google Ads integrations, SAML, SCIM, link import workers (Bitly, Rebrandly, Short.io, CSV) and domain verification cron jobs. API routes for links, domains, tags, folders, analytics and QR are outside ee.
3. rsx analyze dubinc/dub --mode quick --json with a token after an unauthenticated rate-limit failure: 5.3/10, policy passed.
4. Fetched pricing (Links and Partners tables), self-hosting guide and About page.
5. Tier C: conversion tracking, integrations, import workers and SSO are commercial; classification reflects that, with OSI status describing the AGPL core only.
