# Unleash

[Product](https://www.getunleash.io) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Bricks Software AS (Unleash) (business); ownership: **private**; funding: **funded**.

Started 2014 (project-started); years active: 12; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Oslo company; the repository was created 2014-09-29 (Dealroom lists company founding 2019, unverified). SiliconANGLE reports a USD 35 million Series B on 2026-03-04 led by One Peak, with Spark Capital, Frontline Ventures and Firstminute Capital participating as existing investors; total funding USD 51.5 million per the company. Historical investor names, not a current cap table. [1](https://siliconangle.com/2026/03/04/unleash-raises-35m-rein-ai-driven-software-risk/) [2](https://github.com/Unleash/unleash)

Known investors: [One Peak Partners](https://siliconangle.com/2026/03/04/unleash-raises-35m-rein-ai-driven-software-risk/), [Spark Capital](https://siliconangle.com/2026/03/04/unleash-raises-35m-rein-ai-driven-software-risk/), [Frontline Ventures](https://siliconangle.com/2026/03/04/unleash-raises-35m-rein-ai-driven-software-risk/), [Firstminute Capital](https://siliconangle.com/2026/03/04/unleash-raises-35m-rein-ai-driven-software-risk/).

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Open Source (self-hosted) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. 1 project, 2 environments, 5,000 flags, community support. [1](https://www.getunleash.io/pricing) |
| popular | Pay-As-You-Go | published | USD 75/seat | — | — | — | unspecified | vendor cloud or self-hosted. USD 75 per seat per month billed monthly by card; minimum 5 seats for self-hosted, none stated for Cloud; 14-day trial; unlimited projects, environments and flags; SSO, RBAC, change requests, experiments. [1](https://www.getunleash.io/pricing) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No tier between Pay-As-You-Go and Enterprise. [1](https://www.getunleash.io/pricing) |
| enterprise | Custom Enterprise | quote | — | — | — | — | unspecified | vendor commercial cloud. Annual invoiced contract per seat; Cloud, self-hosted or hybrid; Premium support and 99.99% uptime; add-ons for private instance, edge, access logs. [1](https://www.getunleash.io/pricing) |

## Defensibility assessments

- Open-source core with strategies, segments, variants and 25+ SDKs; governance features sit in the paid edition. [1](https://www.getunleash.io/pricing) [2](https://docs.getunleash.io/support/oss-comparison)

## Three product reasons to consider it

1. Activation strategies, stickiness and gradual rollout per environment within a project. [1](https://docs.getunleash.io/concepts/feature-flags)
2. 25+ SDKs, Terraform provider, webhooks and integrations in both editions. [1](https://docs.getunleash.io/support/oss-comparison)
3. Open source is capped at one project and two environments. [1](https://docs.getunleash.io/support/oss-comparison)

## Corporate sponsorship

Status: **business-fallback**. Maintained by the company that sells Unleash Cloud and Enterprise; no separate corporate sponsor identified. [1](https://github.com/Unleash/unleash)

- [Unleash](https://www.getunleash.io): business-steward. [Evidence](https://github.com/Unleash/unleash).

## Self-operation requirements

Mode: **server**. Docker Compose quick start; production needs a persistent server; not executed. [1](https://github.com/Unleash/unleash)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Unleash server (Docker image or Node.js) | required | — | Runtime | docker-compose.yml runs unleashorg/unleash-server. [1](https://github.com/Unleash/unleash/blob/f0938adb4d75bfc6f676ebeb9a4882ac5d91a1f3/docker-compose.yml) |
| PostgreSQL | required | — | Database | docker-compose.yml uses postgres 15. [1](https://github.com/Unleash/unleash/blob/f0938adb4d75bfc6f676ebeb9a4882ac5d91a1f3/docker-compose.yml) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. OSS comparison says open source is suited to 1-4 instances; no CPU or memory minimum found. [1](https://docs.getunleash.io/support/oss-comparison)

## One-click and installer options

Status: **offered**. README also links Heroku and DigitalOcean one-click guides; not individually verified. [1](https://github.com/Unleash/unleash)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [docker compose up -d (README quick start)](https://github.com/Unleash/unleash): **one-command**, first-party. Serves the UI on port 4242 with the default admin login. [1](https://github.com/Unleash/unleash)

[Structured profile](../../research/profiles/unleash.json) · [Claim ledger](../../research/profile-claims/unleash.jsonl) · [Research steps](../../research/profile-audits/unleash.md)
