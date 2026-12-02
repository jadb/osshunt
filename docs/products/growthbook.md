# GrowthBook

[Product](https://www.growthbook.io) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

GrowthBook, Inc. (business); ownership: **private**; funding: **funded**.

Started 2020 (company-founded); years active: 6; years in business: 6. Ages are approximate calendar-year differences as of 2026-12-02.

About page: Graham McNicoll and Jeremy Dorn co-founded GrowthBook in 2020; Y Combinator lists it in its directory. The about page says it is backed by firms behind Airbnb, Stripe, DoorDash and Dropbox without naming them; aggregators report a USD 22.6 million Series A in mid-2025, not verified from a primary source. [1](https://www.growthbook.io/about) [2](https://www.ycombinator.com/companies/growthbook)

Known investors: [Y Combinator](https://www.ycombinator.com/companies/growthbook).

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted Open Source | free | USD 0/organization | — | — | — | unspecified | free self-hosted. 1 project, default environments, unlimited flags and traffic, community support. [1](https://www.growthbook.io/pricing) |
| popular | Pro | published | USD 40/seat | — | — | — | unspecified | vendor commercial cloud. USD 40 per seat per month (up to 30 users, 3 projects, unlimited flags, experiments and traffic) on Cloud; no annual price shown; usage overages for CDN and managed warehouse events. [1](https://www.growthbook.io/pricing) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No tier between Pro and Enterprise. [1](https://www.growthbook.io/pricing) |
| enterprise | Enterprise | quote | — | — | — | — | unspecified | vendor commercial cloud. Custom: SSO and SCIM, custom environments, approval workflows, ramp schedules, holdouts, 99.99% SLA; cloud or self-hosted. [1](https://www.growthbook.io/pricing) |

## Defensibility assessments

- Warehouse-native experiment statistics on top of flags, with an open-source stats engine and a LaunchDarkly importer. [1](https://www.growthbook.io/pricing) [2](https://docs.growthbook.io/guide/importing)

## Three product reasons to consider it

1. Feature flags and A/B experiments with analysis queried from the customer data warehouse. [1](https://www.growthbook.io/pricing)
2. Pricing is per seat, not per event or MAU. [1](https://www.growthbook.io/pricing)
3. Self-hosted open source ships one project and default environments only. [1](https://www.growthbook.io/pricing)

## Corporate sponsorship

Status: **business-fallback**. Maintained by the company that sells GrowthBook Cloud and Enterprise; no separate corporate sponsor identified. [1](https://github.com/growthbook/growthbook)

- [GrowthBook](https://www.growthbook.io): business-steward. [Evidence](https://github.com/growthbook/growthbook).

## Self-operation requirements

Mode: **server**. Docker Compose quick start (dev or staging) and an official Helm chart; not executed. [1](https://docs.growthbook.io/self-host)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| GrowthBook Docker image | required | — | Runtime | Bundles front end, API and Python stats engine. [1](https://docs.growthbook.io/self-host) |
| MongoDB or compatible database | required | — | Database | Stores credentials, experiment cache and metadata; managed Mongo recommended for production. [1](https://docs.growthbook.io/self-host) |
| Data warehouse or event source | conditional | — | Experiment analysis | Needed to compute experiment results, not for flag delivery. [1](https://www.growthbook.io/pricing) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found; production guide linked separately. [1](https://docs.growthbook.io/self-host)

## One-click and installer options

Status: **offered**. No browser one-click found. [1](https://docs.growthbook.io/self-host)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [docker compose up -d (quick start)](https://docs.growthbook.io/self-host): **one-command**, first-party. Runs GrowthBook with MongoDB on port 3000; not for production. [1](https://docs.growthbook.io/self-host)

[Structured profile](../../research/profiles/growthbook.json) · [Claim ledger](../../research/profile-claims/growthbook.jsonl) · [Research steps](../../research/profile-audits/growthbook.md)
