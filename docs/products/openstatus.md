# OpenStatus

[Product](https://www.openstatus.dev) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

OpenStatus (Thibault Le Ouay Ducasse and Maximilian Kaske) (business); ownership: **private**; funding: **bootstrapped**.

Started 2023 (project-started); years active: 3; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

About page: two-person team that met on Twitter in 2023, profitable and self-funded with no venture capital. Repository created 2023-06-19. [1](https://www.openstatus.dev/about) [2](https://github.com/openstatusHQ/openstatus)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (AGPL-3.0) | free | USD 0/site | — | — | — | unspecified | free self-hosted. Zero license cost; operator runs probes, LibSQL, Tinybird and email. [1](https://github.com/openstatusHQ/openstatus/blob/bfe7313bc51577a34473d1a05203303f69f5efdd/LICENSE) |
| popular | Starter | published | USD 30/account | USD 300/account | — | — | unspecified | vendor commercial cloud. USD 30 a month or USD 25 a month billed yearly (USD 300): 20 monitors, 1 status page, custom domain, subscribers. Free Hobby plan: 1 monitor, 1 status page with 3 components. EUR also supported. [1](https://www.openstatus.dev/pricing) |
| business | Pro | published | USD 100/account | USD 1000/account | — | — | unspecified | vendor commercial cloud. USD 100 a month or USD 1,000 a year: 50 monitors, 5 status pages, 30-second checks, 12 months retention. [1](https://www.openstatus.dev/pricing) |
| enterprise | Scale | published | USD 500/account | USD 5000/account | — | — | unspecified | vendor commercial cloud. USD 500 a month or USD 5,000 a year: 10 status pages, 500 components, audit log, white label included. Custom Enterprise plan on request. [1](https://www.openstatus.dev/pricing) |

## Defensibility assessments

- Combines open-source status pages, monitoring and incident response with infrastructure-as-code and an MCP server, in one AGPL codebase. [1](https://github.com/openstatusHQ/openstatus)

## Three product reasons to consider it

1. Status pages with custom domains, password protection, maintenance windows and subscribers by email and RSS. [1](https://www.openstatus.dev/docs/reference/status-page)
2. Monitoring from 28 hosted regions or private-location probes in self-hosted setups. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus)
3. Terraform provider, CLI and MCP server over the same API. [1](https://github.com/openstatusHQ/openstatus#tooling)

## Corporate sponsorship

Status: **business-fallback**. Maintained by the company that sells the hosted service; README shows the Vercel Open Source Program badge, which is not recorded as a cash sponsorship. [1](https://www.openstatus.dev/about) [2](https://github.com/openstatusHQ/openstatus/blob/bfe7313bc51577a34473d1a05203303f69f5efdd/README.md)

- [OpenStatus](https://www.openstatus.dev): business-steward. [Evidence](https://www.openstatus.dev/about).

## Self-operation requirements

Mode: **server**. Docker Compose route; Helm chart for Kubernetes; a lighter status-page-only setup runs four services. Not executed. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) [2](https://www.openstatus.dev/docs/guides/self-host-status-page-only)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Docker and Docker Compose | required | — | Runtime | Compose runs dashboard, server, workflows, status-page and LibSQL. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) |
| LibSQL (Turso) | required | — | Database | Bundled container or external. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) |
| Tinybird (local container or cloud) | required | — | Check results and charts | Analytics store. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) |
| Resend account | required | — | Magic-link and email alerts | Sender address is compiled into templates. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) |
| Private-location probe | required | — | Any monitoring check | Self-hosted instance ships no public probes. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) |
| Cron scheduler | required | — | Private-location health job | System cron or Helm CronJob. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) |
| Upstash Redis, Unkey, Stripe, Slack app | optional | — | Optional integrations | Not bundled. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) [2](https://www.openstatus.dev/docs/guides/self-host-status-page-only)

## One-click and installer options

Status: **offered**. No browser one-click found. [1](https://www.openstatus.dev/docs/guides/self-hosting-openstatus)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [docker compose up -d (README quick start)](https://github.com/openstatusHQ/openstatus#getting-started): **one-command**, first-party. Copy .env.docker.example then run compose; pre-built images on ghcr.io. [1](https://github.com/openstatusHQ/openstatus#getting-started)

[Structured profile](../../research/profiles/openstatus.json) · [Claim ledger](../../research/profile-claims/openstatus.jsonl) · [Research steps](../../research/profile-audits/openstatus.md)
