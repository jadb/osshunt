# Coneshare

[Product](https://www.coneshare.com) · Checked 2026-11-30. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Coneshare (business); ownership: **unknown**; funding: **unknown**.

Started 2025 (project-started); years active: 1; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-11-30.

MIT LICENSE names Coneshare as copyright holder (2025-2026). Repository created 2025-09-13, dated as project start. Pricing page sells services and Pro/Enterprise licenses under the Coneshare name; legal entity, location, founders, ownership, funding and investors not stated in reviewed sources. [1](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/LICENSE) [2](https://www.coneshare.com/pricing) [3](https://github.com/coneshare/coneshare)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Community | free | USD 0/site | — | — | — | unspecified | free self-hosted core. MIT open source, self-hosted via Docker, unlimited seats, datarooms and share links; no license key. Infrastructure, SMTP and storage costs are separate. [1](https://www.coneshare.com/pricing) [2](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/LICENSE) |
| popular | unknown | unknown | — | — | — | — | unspecified | vendor commercial offer. No plan marked most popular or recommended on the pricing page. [1](https://www.coneshare.com/pricing) |
| business | Pro | published | — | USD 2999/site (self-hosted license) | — | — | unspecified | paid self-host license. Page labels the tier Early Access / Contact Sales. Adds full white-labeling, AD/LDAP/ADFS sync, cross-document full-text search and compliance audit log export. Paid services alongside: Done-For-You Setup USD 299 one time; Managed BYOC USD 1,999 a year or USD 199 a month (3-month minimum); support USD 150 an hour. [1](https://www.coneshare.com/pricing) |
| enterprise | Enterprise | quote | — | — | — | — | unspecified | paid self-host license. Page states Enterprise from USD 9,999 a year for multi-tenancy, HA clusters or air-gapped delivery, 24-hour Slack SLA and co-development; contact required, so no base price is recorded. [1](https://www.coneshare.com/pricing) |

## Defensibility assessments

- Most complete open-source virtual data room feature set found (datarooms, watermarks, NDA gates, Q&A, analytics, MCP server) without seat fees, but a young single-vendor project with unknown legal backing. [1](https://www.coneshare.com/pricing) [2](https://github.com/coneshare/coneshare)

## Three product reasons to consider it

1. Virtual datarooms with dynamic watermarks, NDA gates, Q&A and page-by-page analytics are in the MIT community edition. [1](https://www.coneshare.com/pricing) [2](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md)
2. Imports files from Nextcloud, Google Drive or Dropbox so teams keep existing storage while adding link controls and analytics. [1](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md)
3. Unlimited seats and viewers in every tier remove per-seat cost; a remote MCP server lets AI clients manage datarooms and links. [1](https://www.coneshare.com/pricing) [2](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md)

## Corporate sponsorship

Status: **business-fallback**. No corporate sponsor named. The copyright holder named Coneshare sells setup, managed hosting, support and Pro/Enterprise licenses; its legal entity is not stated. Not proof that no sponsors exist. [1](https://www.coneshare.com/pricing) [2](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/LICENSE)

- [Coneshare](https://www.coneshare.com): business-steward. [Evidence](https://www.coneshare.com/pricing).

## Self-operation requirements

Mode: **server**. Production route: clone coneshare-compose, run install.sh, edit app.env (SITE_DOMAIN, email), run start.sh, create a superuser with manage.py. The source repository documents a make-based development build. Not executed. [1](https://github.com/coneshare/coneshare-compose/blob/main/README.md) [2](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Linux host with Docker 19.03.6+ and Compose 2.13+ | required | — | Always | Compose repository README: install on Linux; recommended Ubuntu/Debian or CentOS. [1](https://github.com/coneshare/coneshare-compose/blob/main/README.md) |
| PostgreSQL 14 | required | — | Always | Bundled as postgres:14-bullseye container in docker-compose.yaml. [1](https://github.com/coneshare/coneshare-compose/blob/main/docker-compose.yaml) |
| Redis 6.2 | required | — | Always | Bundled as redis:6.2.14-alpine container. [1](https://github.com/coneshare/coneshare-compose/blob/main/docker-compose.yaml) |
| Web, Celery, video worker and beat containers | required | — | Always | Application image conesharedev/coneshare (rolling tag) runs these roles. [1](https://github.com/coneshare/coneshare-compose/blob/main/docker-compose.yaml) |
| SMTP server | required | — | Invitations and notifications | README says to set email settings in app.env; no managed mail service bundled. [1](https://github.com/coneshare/coneshare-compose/blob/main/README.md) |
| Reverse proxy with TLS | conditional | — | Production | README strongly recommends a reverse proxy; example Nginx and Certbot configuration given. [1](https://github.com/coneshare/coneshare-compose/blob/main/README.md) |
| ClamAV | optional | — | Malware scanning (Compose profile malware) | Started with ./start.sh --profile malware. [1](https://github.com/coneshare/coneshare-compose/blob/main/README.md) |
| Nextcloud, Google Drive or Dropbox | optional | — | Importing files from existing storage | Storage connectors; local upload also works. [1](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md) |
| MCP server container | optional | — | AI client access | mcp_server service in Compose file. [1](https://github.com/coneshare/coneshare-compose/blob/main/docker-compose.yaml) |

Resources: CPU 2 cores; memory 4 GB; storage 20 GB; OS Linux (Ubuntu/Debian or CentOS recommended). Recommended resources from the Compose README; video transcoding and large files add load. [1](https://github.com/coneshare/coneshare-compose/blob/main/README.md)

## One-click and installer options

Status: **none-found**. Install script plus Compose files are a manual self-host route, not a browser one-click or marketplace listing. A paid Done-For-You Setup service exists. [1](https://github.com/coneshare/coneshare-compose/blob/main/README.md) [2](https://www.coneshare.com/pricing)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/coneshare.json) · [Claim ledger](../../research/profile-claims/coneshare.jsonl) · [Research steps](../../research/profile-audits/coneshare.md)
