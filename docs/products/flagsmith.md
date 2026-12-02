# Flagsmith

[Product](https://www.flagsmith.com) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Flagsmith (Bullet Train Ltd) (business); ownership: **private**; funding: **funded**.

Started 2018 (project-started); years active: 8; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Repository created 2018-06-05 as Bullet Train from the agency Solid State Group. Polychrome Capital announced its investment on 2021-01-05, amount undisclosed. Copyright line reads Bullet Train Ltd. Historical investor name, not a current cap table. [1](https://polychromecapital.substack.com/p/our-investment-in-flagsmith) [2](https://github.com/Flagsmith/flagsmith)

Known investors: [Polychrome Capital](https://polychromecapital.substack.com/p/our-investment-in-flagsmith).

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted open source | free | USD 0/organization | — | — | — | unspecified | free self-hosted. No API limits in the open-source self-hosted version; free cloud plan has 50,000 requests a month. [1](https://docs.flagsmith.com/support/faq/open-source-self-hosted) |
| popular | Start-Up | published | USD 45/organization | USD 480/organization | — | — | unspecified | vendor commercial cloud. USD 45 a month or USD 40 a month billed yearly (USD 480): 1M requests, 3 team members, unlimited projects, A/B and multivariate testing, scheduled flags, 14-day trial. [1](https://www.flagsmith.com/pricing) |
| business | Scale-Up | published | USD 300/organization | USD 3000/organization | — | — | unspecified | vendor commercial cloud. USD 300 a month or USD 250 yearly (USD 3,000): 5M requests, up to 20 team members, SAML, roles and permissions, audit logs, change requests. [1](https://www.flagsmith.com/pricing) |
| enterprise | Enterprise | quote | — | — | — | — | unspecified | vendor commercial cloud. Contact sales: LDAP and SCIM, SLA, onboarding, cloud, private cloud or self-hosted. [1](https://www.flagsmith.com/pricing) |

## Defensibility assessments

- Open-source core with remote config and experimentation plus a self-hosted enterprise image, and an importer for LaunchDarkly. [1](https://docs.flagsmith.com/support/faq/open-source-self-hosted) [2](https://docs.flagsmith.com/integrations/importers/launchdarkly)

## Three product reasons to consider it

1. Feature flags with remote config and experimentation in one open platform. [1](https://github.com/Flagsmith/flagsmith)
2. Self-hosted open source has no API request limits. [1](https://docs.flagsmith.com/support/faq/open-source-self-hosted)
3. Cloud, private cloud or on-premises with the same codebase. [1](https://www.flagsmith.com/pricing)

## Corporate sponsorship

Status: **business-fallback**. Maintained by the company that sells the hosted and enterprise versions; no separate corporate sponsor identified. [1](https://github.com/Flagsmith/flagsmith)

- [Flagsmith](https://www.flagsmith.com): business-steward. [Evidence](https://github.com/Flagsmith/flagsmith).

## Self-operation requirements

Mode: **server**. Docker Compose, Kubernetes with Helm and manual installs documented; not executed. [1](https://docs.flagsmith.com/deployment-self-hosting)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Flagsmith API and frontend (Docker image) | required | — | Runtime | docker-compose.yml runs the API, a task processor and Postgres. [1](https://github.com/Flagsmith/flagsmith/blob/c4121d985121cfc7d2e942cd53e0c90574240462/docker-compose.yml) |
| PostgreSQL | required | — | Database | docker-compose.yml uses postgres 15.5; Oracle and MySQL need the enterprise image. [1](https://github.com/Flagsmith/flagsmith/blob/c4121d985121cfc7d2e942cd53e0c90574240462/docker-compose.yml) |
| Task processor and Redis | optional | — | Background tasks and caching | Documented as configurable options. [1](https://docs.flagsmith.com/deployment-self-hosting) |
| AWS SES credentials | optional | — | Email | Passed as environment variables. [1](https://docs.flagsmith.com/support/faq/open-source-self-hosted) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. Sizing guide linked from the deployment page; no figures captured. [1](https://docs.flagsmith.com/deployment-self-hosting)

## One-click and installer options

Status: **offered**. The deployment page also advertises one-click installers; none was individually verified. [1](https://docs.flagsmith.com/deployment-self-hosting)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [Docker Compose in the repository](https://github.com/Flagsmith/flagsmith): **one-command**, first-party. docker-compose.yml starts the stack. [1](https://github.com/Flagsmith/flagsmith/blob/c4121d985121cfc7d2e942cd53e0c90574240462/docker-compose.yml)

[Structured profile](../../research/profiles/flagsmith.json) · [Claim ledger](../../research/profile-claims/flagsmith.jsonl) · [Research steps](../../research/profile-audits/flagsmith.md)
