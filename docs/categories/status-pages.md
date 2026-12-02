# Status pages and incident communication

Publish service status, incidents and scheduled maintenance to customers on a branded or custom-domain page, with component health, subscriber notifications, uptime history and an API.

Audience: Engineering, SRE and IT operations teams, customer support and communications staff who tell customers what is broken, and SaaS and platform companies that owe customers visible availability. Bought by operations, support and communications roles at any company that runs a customer-facing service; narrower than tools every department uses. Buying intent differs from monitoring (detecting failures and alerting staff) and from support helpdesks (handling individual tickets): the purchase is a public or private page that communicates incidents and maintenance to subscribers. Placed after hosting and backend, ahead of monitoring, which shares the engineering and operations buyers.

Use-case sources: [1](https://www.atlassian.com/software/statuspage/pricing), [2](https://instatus.com/pricing), [3](https://status.io/pricing/), [4](https://www.sorryapp.com/pricing/).

- [Better Stack](https://betterstack.com): USD 12/account/month, annual billing. Status pages are part of the Better Stack platform: the free tier includes 1 status page with 1,000 subscribers. Each additional public status page USD 12 a month on annual billing or USD 15 monthly; extra 1,000 subscribers USD 40 a month; custom CSS, white label, password, IP allowlist, SSO and custom email domain are per-page add-ons. Responder licences (incident management and on-call, includes status pages) USD 29 annual or USD 34 monthly per licence. [Pricing](https://betterstack.com/pricing).
  [Pricing tiers, organization and product reasons](../products/better-stack.md).
- [Hyperping](https://hyperping.com): USD 24/account/month, annual billing. Yearly view: Essentials USD 24 a month (USD 290 billed yearly, 3 seats, 1 status page with custom domain, 100 subscribers, 50 monitors); Pro USD 74 (USD 890 yearly, 3 public or private status pages, 1,000 subscribers, SAML SSO); Business USD 249 (USD 2,990 yearly, 10 status pages, unlimited subscribers, white labeling). Monthly-billing prices not read. 20 monitors free. [Pricing](https://hyperping.com/pricing).
  [Pricing tiers, organization and product reasons](../products/hyperping.md).
- [incident.io](https://incident.io): USD 15/seat/month, annual billing. Status pages ship inside the incident.io platform. Basic is free forever and includes a status page; Team USD 15 per user a month on annual billing or USD 19 monthly adds multi-team on-call (on-call USD 10 per user more); Pro USD 25 per user a month (on-call USD 20 more); Enterprise quote. Page subscribers are unlimited on every plan; internal pages start on Team and unlimited public pages on Enterprise. [Pricing](https://incident.io/pricing).
  [Pricing tiers, organization and product reasons](../products/incident-io.md).
- [Instatus](https://instatus.com): USD 15/account/month, annual billing. Pro USD 15 a month on yearly billing (25 percent off) or USD 20 monthly: 50 monitors, 30-second checks, custom domain, 5,000 subscribers. Business USD 225 yearly or USD 300 monthly: 1,000 monitors, 25,000 subscribers, SAML SSO, private pages. Starter is free (1 public status page, 200 subscribers, 15 monitors). Enterprise custom. [Pricing](https://instatus.com/pricing).
  [Pricing tiers, organization and product reasons](../products/instatus.md).
- [Sorry](https://www.sorryapp.com): USD 99/account/month, monthly billing. Single Status Page plan from USD 99 a month billed monthly (yearly payment also offered, price not shown): 1,000 subscribers, 5 team members, custom domain, component subscriptions, SAML SSO, REST and Status API. Team members from USD 5 a month each; private status pages and multiple status pages are add-ons. 7-day free trial; enterprise on request. Operated by SorryApp LTD. [Pricing](https://www.sorryapp.com/pricing/).
  [Pricing tiers, organization and product reasons](../products/sorry.md).
- [Status.io](https://status.io): USD 79/account/month, monthly billing. Basic USD 79 a month (500 subscribers, 5 team members); Standard USD 149 (2,000 subscribers, 20 team members); Plus USD 349 (5,000 subscribers, 50 team members). Annual subscription gives a 5 percent discount; PO invoicing on annual plans only. Operated by T3CH.com LLC. [Pricing](https://status.io/pricing/).
  [Pricing tiers, organization and product reasons](../products/status-io.md).
- [Atlassian Statuspage](https://www.atlassian.com/software/statuspage): USD 29/account/month, monthly billing. Hobby USD 29 a month (250 subscribers, 5 team members, custom domain, API); Startup USD 99 (1,000 subscribers, SMS and webhook); Business USD 399 (5,000 subscribers, component subscriptions, RBAC); Enterprise USD 1,499 (25,000 subscribers). Free plan: 100 subscribers, 25 components, 2 team members. Private and audience-specific pages are priced separately. Yearly credit card billing is manual through a signed order form. [Pricing](https://www.atlassian.com/software/statuspage/pricing).
  [Pricing tiers, organization and product reasons](../products/statuspage.md).

### cState — A

MIT license pinned at the observed commit; free, no paid edition or hosted offer found. cState is a Hugo theme that builds a static status page; incidents are Markdown files created by command line or a CMS. The README states it cannot do automatic monitoring or notifications out of the box (RSS and a read-only API are provided), so it replaces only the publishing part of a status page product.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/cstate/cstate/blob/1f53d60257d32f9ec981846eb55e55de3051de71/LICENSE.md), [edition evidence](https://github.com/cstate/cstate/blob/1f53d60257d32f9ec981846eb55e55de3051de71/README.md), [hosting](https://github.com/cstate/cstate/blob/1f53d60257d32f9ec981846eb55e55de3051de71/README.md), [repository](https://github.com/cstate/cstate).

[Sponsors, requirements, installation options, pricing and product profile](../products/cstate.md).

Repository: pushed 2026-10-17T10:52:34Z; latest commit 2026-10-15T12:21:10Z; latest published release 6.0.2 (2026-10-15T16:43:38Z). Quick analysis: 6/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Atlassian Statuspage → cState: **partial**. Static, fast incident and maintenance pages with component categories, RSS, a read-only API and badges; hosting and custom domain are your static host. No monitoring, no subscriber emails and no admin UI beyond a CMS you add; migration is manual authoring of past incidents as Markdown. [1](https://github.com/cstate/cstate/blob/1f53d60257d32f9ec981846eb55e55de3051de71/README.md) [2](https://www.atlassian.com/software/statuspage/pricing)

### Gatus — A

Apache-2.0 license pinned at the observed commit; no enterprise directory or edition comparison found. Gatus is a developer-oriented health dashboard and status page configured in YAML: endpoint checks (HTTP, TCP, ICMP, DNS and more) with conditions, many alert providers and system-wide announcements, which the README says are what other products call incident communications. No subscriber email lists for visitors, no per-component incident timeline. The README points to a managed solution at gatus.io (pricing page is JavaScript-rendered and was not captured).

License: Apache-2.0; identified core OSI: yes; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/LICENSE), [edition evidence](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md), [hosting](https://gatus.io), [repository](https://github.com/TwiN/gatus).

[Sponsors, requirements, installation options, pricing and product profile](../products/gatus.md).

Repository: pushed 2026-12-02T02:44:11Z; latest commit 2026-12-02T02:44:10Z; latest published release v5.38.0 (2026-10-28T20:44:28Z). Quick analysis: 6.7/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Better Stack → Gatus: **partial**. Replaces endpoint health checks with condition evaluation, alerting to many providers and a status dashboard with announcements. No subscribers, on-call schedules or incident timeline; configuration is YAML, so Better Stack monitors need manual translation. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md) [2](https://betterstack.com/pricing)
- Hyperping → Gatus: **partial**. Condition-based endpoint checks, alerting and a status page with announcements. No subscribers, on-call or browser checks; YAML-only configuration. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md) [2](https://hyperping.com/pricing)

### Kener — A

MIT license pinned at the observed commit; no enterprise directory or edition comparison; the README describes it as free and open source. SvelteKit and Node.js status page with monitors, alerting, incidents, maintenances, user subscriptions, RSS, OpenID Connect and internationalization documented. Uses Redis for caching. Maintained by one developer; no hosted offer found.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/rajnandan1/kener/blob/fee20513d9cda011c91b3d20521fdda646465adf/LICENSE), [edition evidence](https://kener.ing/docs/v4/getting-started/introduction), [hosting](https://kener.ing/docs/v4/getting-started/quick-start), [repository](https://github.com/rajnandan1/kener).

[Sponsors, requirements, installation options, pricing and product profile](../products/kener.md).

Repository: pushed 2026-11-22T06:27:20Z; latest commit 2026-11-22T06:27:20Z; latest published release v4.2.2 (2026-11-19T08:13:13Z). Quick analysis: 6.4/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Instatus → Kener: **partial**. Status page with monitors, incidents, maintenances, subscribers and RSS; the modern UI and custom domain through your own hosting resemble Instatus. No import path, no on-call or SMS escalation, and checks run from your server only. [1](https://kener.ing/docs/v4/getting-started/introduction) [2](https://instatus.com/pricing)
- Sorry → Kener: **partial**. Status page with incidents, maintenances, subscriptions and RSS. No changelog or notices feature, multiple-page collections or SAML team SSO is documented; no importer. [1](https://kener.ing/docs/v4/getting-started/introduction) [2](https://www.sorryapp.com/pricing/)
- Status.io → Kener: **partial**. Covers component status, incidents, maintenance, subscriptions and RSS. No SMS, ChatOps broadcast to Slack or Teams for subscribers, audit trail or SAML status-page SSO documented; no importer. [1](https://kener.ing/docs/v4/getting-started/introduction) [2](https://status.io/pricing/)
- Atlassian Statuspage → Kener: **partial**. Covers a public status page with monitors, incidents, maintenances, email subscriptions, RSS and OpenID Connect login for the team. No Statuspage import; recreate components and subscribers. Single maintainer, requires Redis; SMS and webhook subscribers, audience-specific and private page types and role-based access control are not documented. [1](https://kener.ing/docs/v4/getting-started/introduction) [2](https://kener.ing/docs/v4/getting-started/quick-start) [3](https://www.atlassian.com/software/statuspage/pricing)

### OpenStatus — A

Single AGPLv3 LICENSE pinned at the observed commit; the repository tree has no ee, enterprise or commercial directory and the self-hosting guide says plan limits are set in the database and Stripe is optional. Status pages, incident response, subscribers by email and RSS, maintenance, custom domains, API, CLI, Terraform provider and MCP server are in the open code. Hosted plans sell quotas and add-ons (white label, SSO, password and IP protection) on the vendor cloud; those are service costs here because the self-hosted code carries no such gate. The repository publishes container images, not tagged releases.

License: AGPL-3.0-only; identified core OSI: yes; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/openstatusHQ/openstatus/blob/bfe7313bc51577a34473d1a05203303f69f5efdd/LICENSE), [edition evidence](https://www.openstatus.dev/docs/reference/status-page), [hosting](https://www.openstatus.dev/docs/guides/self-hosting-openstatus), [repository](https://github.com/openstatusHQ/openstatus).

[Sponsors, requirements, installation options, pricing and product profile](../products/openstatus.md).

Service costs/limits: Self-hosted stack ships no public probes: every check runs from a private-location probe you deploy. Needs LibSQL and Tinybird (bundled in Compose), a Resend account for email, and a cron scheduler; Slack agent needs your own Slack app; custom domains are set manually (no Vercel registration).

Repository: pushed 2026-12-01T09:30:23Z; latest commit 2026-12-01T07:47:00Z; latest published release unverified or unavailable (n/a). Quick analysis: 6.1/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Better Stack → OpenStatus: **partial**. Matches the combination of uptime monitors, incident management and status pages with subscribers, custom domain and Terraform; Slack-based incident declaration is documented. Better Stack on-call scheduling with phone alerts, log management and error tracking are not replaced. No importer; recreate monitors and pages. [1](https://www.openstatus.dev/docs/reference/status-page) [2](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) [3](https://betterstack.com/pricing)
- Hyperping → OpenStatus: **partial**. Same bundle of uptime monitoring, status pages with subscribers and incident management with multi-region checks only via your own probes when self-hosted; Hyperping server monitoring agents, logs and browser checks are not replaced. No importer. [1](https://www.openstatus.dev/docs/reference/status-page) [2](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) [3](https://hyperping.com/pricing)
- incident.io → OpenStatus: **partial**. Overlaps the incident response and status page parts: severity, commander and timeline in the dashboard or Slack, linked status reports and unlimited subscribers. incident.io on-call, workflows, post-mortem tooling and AI investigation are not replaced, and the Slack agent needs your own Slack app when self-hosted. [1](https://www.openstatus.dev/docs/reference/status-page) [2](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) [3](https://incident.io/pricing)
- Instatus → OpenStatus: **partial**. Closest overlap in the group: status pages with custom domain, subscribers, maintenance, private (password) pages and built-in uptime monitoring from multiple regions. No Instatus importer found. Instatus per-region checks need your own probes when self-hosted; SAML SSO and white label are paid add-ons only on the hosted service. [1](https://www.openstatus.dev/docs/reference/status-page) [2](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) [3](https://instatus.com/pricing)
- Sorry → OpenStatus: **partial**. Public and private-style status pages with components, incidents, maintenance, subscribers and API. Sorry change log and general notices, status page collections and component subscriptions with automatic login are not documented in the open code; no import, subscribers re-subscribe. [1](https://www.openstatus.dev/docs/reference/status-page) [2](https://www.sorryapp.com/pricing/)
- Status.io → OpenStatus: **partial**. Covers incident and maintenance communication, component status, subscribers, custom domain and API. Status.io metrics, containers, location map and SMS via Twilio or Vonage have no documented equivalent and there is no importer; subscribers must opt in again. [1](https://www.openstatus.dev/docs/reference/status-page) [2](https://status.io/pricing/)
- Atlassian Statuspage → OpenStatus: **partial**. Public status pages with components, status reports, maintenance windows, email and RSS subscribers, custom domain, password protection and API cover the Statuspage public-page workflow; subscribers are unlimited without per-subscriber fees in the open code. No Statuspage importer found: recreate components and re-collect subscribers. Self-hosting needs a private-location probe, Resend for email, and manual domain setup; SMS subscribers and component-level subscription parity are not documented. [1](https://www.openstatus.dev/docs/reference/status-page) [2](https://www.openstatus.dev/docs/guides/self-hosting-openstatus) [3](https://www.atlassian.com/software/statuspage/pricing)

### Upptime — A

MIT license pinned at the observed commit; no paid edition or hosted offer found. Upptime is a GitHub template: checks run as GitHub Actions workflows from upptime/uptime-monitor (MIT, v1.46.5 released 2026-10-25 by automation), incidents are GitHub Issues and the status site is generated for GitHub Pages. The template repository itself shows recent commits only by the Upptime Bot; maintenance of the engine repository is largely dependency automation. Minimum check interval is 5 minutes; there is no subscriber email feature (updates go through GitHub notifications and chat webhooks).

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/upptime/upptime/blob/2a0d97bd0a944ce6750d788aec75225b0ca189d3/LICENSE), [edition evidence](https://upptime.js.org/docs), [hosting](https://upptime.js.org/docs/get-started), [repository](https://github.com/upptime/upptime).

[Sponsors, requirements, installation options, pricing and product profile](../products/upptime.md).

Service costs/limits: Needs a GitHub account and repository with Actions and Pages; GitHub Actions minutes, Pages limits and schedule jitter apply and private repositories consume paid minutes.

Repository: pushed 2026-12-01T15:14:24Z; latest commit 2026-12-01T15:14:22Z; latest published release v2.0.0 (2020-10-13T21:00:25Z). Quick analysis: 5.5/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Hyperping → Upptime: **partial**. Uptime checks every 5 minutes on GitHub Actions with incidents as GitHub issues and a Pages status site. Slower checks, no visitor subscriptions or on-call; depends on a GitHub repository and Actions minutes. [1](https://upptime.js.org/docs) [2](https://hyperping.com/pricing)

### Uptime Kuma — A

Status pages are a documented core feature: multiple status pages, mapping status pages to domains, and 90+ notification services, all MIT with no commercial edition. monitoring scope: MIT project; upstream README publishes self-hosted monitoring, notifications, and status pages without commercial edition or feature tiers. No first-party paid hosting identified.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/louislam/uptime-kuma/blob/2adb5bc32cb53a93722a7c348364a8290acd74d4/LICENSE), [edition evidence](https://github.com/louislam/uptime-kuma#-features), [hosting](https://github.com/louislam/uptime-kuma#-how-to-install), [repository](https://github.com/louislam/uptime-kuma).

[Sponsors, requirements, installation options, pricing and product profile](../products/uptime-kuma.md).

Repository: pushed 2026-10-21T00:06:24Z; latest commit 2026-10-20T12:15:52Z; latest published release 2.5.6 (2026-10-09T15:46:26Z). Quick analysis: 7.3/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Better Stack → Uptime Kuma: **partial**. Replaces uptime monitoring and a basic public status page. Better Stack incident management, on-call phone and SMS alerting, subscribers and the rest of the platform are not covered, and checks run from your own servers rather than a managed multi-region network. [1](https://github.com/louislam/uptime-kuma#-features) [2](https://betterstack.com/pricing)
- Hyperping → Uptime Kuma: **partial**. Replaces HTTP, TCP, DNS and push checks with status pages and notifications. No SMS subscribers or email access codes, no multi-region checks and no on-call policies; no importer. [1](https://github.com/louislam/uptime-kuma#-features) [2](https://hyperping.com/pricing)
- Instatus → Uptime Kuma: **partial**. Monitoring plus status pages in one self-hosted tool, with checks from your own location only and no visitor subscriptions. Instatus subscriber notifications, private pages and on-call features are not replaced; there is no importer. [1](https://github.com/louislam/uptime-kuma#-features) [2](https://instatus.com/pricing)
- Atlassian Statuspage → Uptime Kuma: **partial**. Provides multiple status pages mapped to your own domains with incident posts and maintenance, plus 90+ notification channels for staff. Visitors cannot subscribe by email or SMS, which is the core Statuspage subscriber feature, and nothing imports Statuspage components. Useful where the status page is mostly a public display of monitors. [1](https://github.com/louislam/uptime-kuma#-features) [2](https://www.atlassian.com/software/statuspage/pricing)

### Vigil — A

MPL-2.0 license pinned at the observed commit (file-level copyleft, OSI-approved); no paid edition. Rust status page and monitor for microservices: probes HTTP, TCP, SSH and ICMP targets, notifies by Slack, email, SMS and other channels, shows a public page on your domain and publishes announcements. The README names Crisp Status as a hosted port run by the author's company; that is a separate product, not a Vigil edition.

License: MPL-2.0; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/valeriansaliou/vigil/blob/ff91dcf158da72546d74947bfeb50c77489d7f2f/LICENSE.md), [edition evidence](https://github.com/valeriansaliou/vigil/blob/ff91dcf158da72546d74947bfeb50c77489d7f2f/README.md), [hosting](https://github.com/valeriansaliou/vigil/blob/ff91dcf158da72546d74947bfeb50c77489d7f2f/README.md), [repository](https://github.com/valeriansaliou/vigil).

[Sponsors, requirements, installation options, pricing and product profile](../products/vigil.md).

Repository: pushed 2026-10-10T09:04:51Z; latest commit 2026-10-10T09:04:47Z; latest published release v1.29.0 (2026-03-26T22:03:52Z). Quick analysis: 5.4/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Better Stack → Vigil: **partial**. Replaces HTTP, TCP, SSH and ICMP probing with a public status page and announcements and multi-channel alerts. No subscriber list, no on-call, no incident management; probes run from where you host it, with an optional local daemon for other networks. [1](https://github.com/valeriansaliou/vigil/blob/ff91dcf158da72546d74947bfeb50c77489d7f2f/README.md) [2](https://betterstack.com/pricing)

### Cachet — S

LICENSE.md pinned at the observed commit is a custom Cachet License: use and modification permitted, but it forbids distributing the software as a standalone product (only as part of another application) and forbids relicensing; Alt Three Services Limited reserves all other rights and offers separate terms by contact. That is source-available, not an OSI license, so tier S regardless of feature gates. Cachet v3.x (Laravel, Filament) is under development and its installation guide says it is not yet released; the latest published release is v2.4.1 (2023-11-07, older 2.x line). Documented v3 features: incidents, components, schedules, metrics, subscribers, webhooks, API keys, status badges. No hosted offer found; professional installation is sold.

License: Cachet License (Alt Three Services Limited); identified core OSI: no/unresolved; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/cachethq/cachet/blob/49a66ee9c405cfa6d4478623a620386f8d3a3dbe/LICENSE.md), [edition evidence](https://cachethq.io/docs/v3.x/installation), [hosting](https://cachethq.io/docs/v3.x/installation), [repository](https://github.com/cachethq/cachet).

[Sponsors, requirements, installation options, pricing and product profile](../products/cachet.md).

Repository: pushed 2026-11-30T11:27:56Z; latest commit 2026-11-30T11:25:50Z; latest published release v2.4.1 (2023-11-07T21:31:56Z). Quick analysis: 5.5/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Atlassian Statuspage → Cachet: **partial**. Cachet v3 documents incidents, components, schedules (maintenance), metrics, subscribers, webhooks and a JSON API, which cover the core Statuspage workflow. Cachet v3.x is not yet released, its v2 migration path is incomplete, the license is source-available (tier S), and no Statuspage import was found: export components and subscribers by API and recreate them. Custom domain and branding are your own hosting and theme work; SMS notifications and Atlassian Guard SSO have no equivalent. [1](https://cachethq.io/docs/v3.x/installation) [2](https://cachethq.io/) [3](https://www.atlassian.com/software/statuspage/pricing)

[Category research and unresolved questions](../../research/categories/status-pages.json) · [Research audit](../../research/audits/status-pages.md) · [Sourced claims](../../research/claims/status-pages.jsonl)
