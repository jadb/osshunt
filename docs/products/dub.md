# Dub

[Product](https://dub.co) · Checked 2026-11-30. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Dub Technologies, Inc. (business); ownership: **private**; funding: **funded**.

Started 2022 (project-started); years active: 4; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-11-30.

Launched in 2022 as a side project and became a company in 2024 (LICENSE copyright Dub Technologies, Inc. 2024-present); repository created 2022-08-27. The About page names notable backers, 20 in total, and no round size. Listed names are those shown on the page, not a cap table. Fully remote team. [1](https://dub.co/about) [2](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/LICENSE.md) [3](https://github.com/dubinc/dub.link)

Known investors: [Joseph Jacks (OSS Capital)](https://dub.co/about), [Guillermo Rauch](https://dub.co/about), [Balaji Srinivasan](https://dub.co/about), [Koen Bok](https://dub.co/about), [Eoghan McCabe](https://dub.co/about).

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Community edition (AGPL core) | free | USD 0/site | — | — | — | unspecified | free self-hosted core. Code outside the ee folders is AGPLv3 with no license fee; infrastructure and external services (Tinybird, Upstash, MySQL, Vercel, R2 or S3) cost extra. ee code needs an Enterprise subscription for production use. [1](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/LICENSE.md) |
| popular | Links Business | published | USD 90/workspace (10 users, 10,000 new links a month) | USD 972/workspace (10 users, 10,000 new links a month) | — | — | unspecified | vendor commercial cloud. Business is labelled Most popular without saying which price point; shown is the lower one: USD 90 a month or USD 972 a year (USD 81 a month annual), 250,000 tracked events, 100 domains. Larger Business step USD 180 and 25,000 links. [1](https://dub.co/pricing) |
| business | Links Advanced | published | USD 300/workspace (20 users, 50,000 new links a month) | USD 3240/workspace (20 users, 50,000 new links a month) | — | — | unspecified | vendor commercial cloud. USD 300 a month or USD 3,240 a year (USD 270 a month annual): 1 million tracked events, 250 domains. Higher steps USD 600 and USD 900. Pro starts at USD 30 a month. [1](https://dub.co/pricing) |
| enterprise | Enterprise | quote | — | — | — | — | unspecified | vendor commercial cloud or paid ee license. Unlimited links, events, domains, users, SAML SSO, audit logs, dedicated Slack support; quote through sales. [1](https://dub.co/pricing) |

## Defensibility assessments

- Largest community in the category (about 25,000 GitHub stars) and a hosted product with many named customers, but the self-host path depends on four managed services and a commercial ee boundary. [1](https://github.com/dubinc/dub.link) [2](https://dub.co/pricing)

## Three product reasons to consider it

1. Modern link attribution stack: links, custom domains, tags, folders, QR codes, analytics and an OpenAPI-documented API in the AGPL core. [1](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/README.md) [2](https://dub.co/docs/self-hosting/guide)
2. Clear open-core boundary: ee folders hold conversion tracking, integrations, SSO and import workers. [1](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/apps/web/app/(ee)/README.md)
3. Very active development: commits through 2026-10-26 and official SDKs in six languages maintained under the same organization. [1](https://github.com/dubinc/dub.link) [2](https://github.com/dubinc)

## Corporate sponsorship

Status: **business-fallback**. LICENSE names Dub Technologies, Inc.; the README says its full-time engineering team builds the enterprise features. No corporate sponsor named. Not proof none exists. [1](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/LICENSE.md) [2](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/README.md)

- [Dub Technologies, Inc.](https://dub.co): business-steward. [Evidence](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/LICENSE.md).

## Self-operation requirements

Mode: **server**. Guide says Docker is not supported and the maintainers plan to make services optional later (native MySQL, Redis, ClickHouse, GeoLite2). The guide was written before the 2026-10-26 repository simplification and was not executed. Conversion tracking and SSO need commercial ee code. [1](https://dub.co/docs/self-hosting/guide) [2](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/LICENSE.md)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Vercel | required | — | Hosting and Edge Middleware | Guide deploys apps/web to Vercel. [1](https://dub.co/docs/self-hosting/guide) |
| MySQL (PlanetScale or Railway) | required | — | User and link data | Guide notes PlanetScale has no free tier and suggests a MySQL database on Railway. [1](https://dub.co/docs/self-hosting/guide) |
| Upstash Redis and QStash | required | — | Link metadata cache, redirects and queue | Required by the guide. [1](https://dub.co/docs/self-hosting/guide) |
| Tinybird | required | — | Click event analytics | ClickHouse-backed time-series click events. [1](https://dub.co/docs/self-hosting/guide) |
| Cloudflare R2 | one-of | object-storage | Object storage for logos, avatars and social cards | Guide recommends R2 as cheaper. [1](https://dub.co/docs/self-hosting/guide) |
| AWS S3 | one-of | object-storage | Object storage for logos, avatars and social cards | Alternative to R2. [1](https://dub.co/docs/self-hosting/guide) |
| Resend | optional | — | Magic-link email sign-in | Required only for magic links. [1](https://dub.co/docs/self-hosting/guide) |
| GitHub OAuth app and Unsplash | optional | — | GitHub sign-in and custom social cards | Both optional. [1](https://dub.co/docs/self-hosting/guide) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum; the stack is managed services and serverless hosting. The bundled docker-compose.yml is marked local development only. [1](https://dub.co/docs/self-hosting/guide) [2](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/apps/web/docker-compose.yml)

## One-click and installer options

Status: **none-found**. Guide uses manual clone, environment configuration and Vercel deployment; no one-click deploy or marketplace listing found in the guide. [1](https://dub.co/docs/self-hosting/guide)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/dub.json) · [Claim ledger](../../research/profile-claims/dub.jsonl) · [Research steps](../../research/profile-audits/dub.md)
