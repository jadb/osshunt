# Papermark

[Product](https://www.papermark.com) · Checked 2026-11-30. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Papermark, Inc. (business); ownership: **unknown**; funding: **unknown**.

Started 2023 (project-started); years active: 3; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-11-30.

LICENSE names Papermark, Inc. as copyright holder (2023-present). Repository created 2023-05-29; GitHub organization created 2023-09-16, dated as project start, not incorporation. The About page states the project started as open source and gives no founding year, founders, location, investors or funding; none found in reviewed sources. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/LICENSE) [2](https://www.papermark.com/about) [3](https://github.com/papermark/papermark)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Community edition (AGPL core) | free | EUR 0/site | — | — | — | unspecified | free self-hosted core. Software license cost is zero for code outside the ee directories; infrastructure and external services (Postgres, S3 or Vercel Blob, Resend, Tinybird) cost extra. Code under ee and app/(ee) may be used in production only with a Papermark Enterprise subscription. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/LICENSE) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/ee/LICENSE.md) |
| popular | unknown | unknown | — | — | — | — | unspecified | vendor commercial cloud. Pricing page marks no plan as most popular. [1](https://www.papermark.com/pricing) |
| business | Business | published | EUR 79/team (3 members) | EUR 708/team (3 members) | — | — | unspecified | vendor commercial cloud. Annual billing EUR 59 a month (EUR 708 a year); monthly billing EUR 79. 1,000 documents, multi-file sharing, custom domain for documents, screenshot protection, API, CLI, MCP. Data Rooms plan (3 members): EUR 99 annual / EUR 149 monthly; higher Data Rooms Plus, Premium and Unlimited plans up to EUR 999 / EUR 1,499. Additional user EUR 19 / 26. [1](https://www.papermark.com/pricing) |
| enterprise | Enterprise | quote | — | — | — | — | unspecified | paid self-host license or commercial cloud. Custom quote on request; page lists self-hosting (open source), SSO, full white-label, custom features and dedicated support. Managed self-hosting and support are offered only on this plan. [1](https://www.papermark.com/pricing) [2](https://www.papermark.com/enterprise) |

## Defensibility assessments

- Largest community in the category (about 9,500 GitHub stars) and a hosted product used across many companies, but the commercial ee boundary and a stack reliant on external services make independent self-hosting heavier than the open core implies. [1](https://github.com/papermark/papermark) [2](https://www.papermark.com/about)

## Three product reasons to consider it

1. Shareable links with page-level analytics, custom domain and branding cover the core DocSend loop on the free self-hostable code path. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://www.papermark.com/pricing)
2. Data rooms, Q&A conversations and granular permissions exist in the repository but are licensed commercially under ee, giving a clear upgrade route to a full virtual data room. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/ee/README.md) [2](https://www.papermark.com/pricing)
3. Active public development (about 100 commits between June and August 2026, issues updated in the last week) and an API, CLI and MCP surface on cloud plans. [1](https://github.com/papermark/papermark) [2](https://www.papermark.com/pricing)

## Corporate sponsorship

Status: **business-fallback**. No corporate sponsor named in README or repository files reviewed. Papermark, Inc. holds the copyright, sells hosted plans and the Enterprise license, and develops the project. Not proof that no sponsors exist. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/LICENSE) [2](https://www.papermark.com/pricing)

- [Papermark, Inc.](https://www.papermark.com): business-steward. [Evidence](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/LICENSE).

## Self-operation requirements

Mode: **server**. README gives a source install: clone, copy .env.example, run Prisma initialization, start Next.js; Vercel is listed as the hosting platform. Pricing page says self-hosting is an Enterprise feature; ee-licensed folders are imported by core UI components, so a build without a commercial agreement is not clearly separable. Not executed. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/ee/LICENSE.md) [3](https://www.papermark.com/pricing)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Node.js 18.17 or newer | required | — | Always | Next.js application per README prerequisites. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) |
| PostgreSQL | required | — | Always | Prisma ORM; connection strings POSTGRES_PRISMA_URL and POSTGRES_PRISMA_URL_NON_POOLING. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/.env.example) |
| AWS S3 | one-of | blob-storage | Document storage | README: blob storage currently AWS S3 or Vercel Blob; .env.example lists NEXT_PRIVATE_UPLOAD_* S3 variables. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/.env.example) |
| Vercel Blob | one-of | blob-storage | Document storage | Alternative to S3 via BLOB_READ_WRITE_TOKEN. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/.env.example) |
| Resend | required | — | Sending email | README prerequisite for sending emails; no SMTP alternative documented in the README. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/.env.example) |
| Tinybird | required | — | View analytics | README includes Tinybird database preparation steps and TINYBIRD_TOKEN is in .env.example; analytics depend on this external service. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/.env.example) |
| Trigger.dev, Upstash QStash and Upstash Redis | optional | — | Background jobs, queues and locking | Variables listed in .env.example; required scope for a minimal install not established. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/.env.example) |
| Google OAuth or Hanko passkeys | optional | — | Sign-in methods | Optional login providers listed in .env.example; email login also exists. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/.env.example) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum or operating system requirement found in README. No Dockerfile or Compose file in the repository tree at the pinned commit. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md)

## One-click and installer options

Status: **none-found**. No deploy button, Compose file or marketplace listing in the README or repository tree at the pinned commit. A third-party Docker Swarm repository exists but is not official. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/papermark.json) · [Claim ledger](../../research/profile-claims/papermark.jsonl) · [Research steps](../../research/profile-audits/papermark.md)
