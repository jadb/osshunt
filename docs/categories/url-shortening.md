# URL shortening and branded links

Create short and branded links on custom domains, with click analytics, QR codes, API access and team management for campaigns, messaging and product links.

Audience: Marketing, communications and growth teams, product and support teams sending links by SMS, email and print, and developers generating links through an API. Used mainly by marketing, communications and growth staff, plus developers who automate link creation; narrower than tools every department uses. Buying intent differs from social publishing (scheduling and posting content) and web analytics (measuring visits to a site you control): the purchase is a branded redirect layer with per-link click and scan data, QR codes and custom domains. Placed immediately after social publishing, which shares the same marketing and communications buyers.

Use-case sources: [1](https://bitly.com/pages/pricing), [2](https://www.rebrandly.com/pricing), [3](https://short.io/pricing), [4](https://tinyurl.com/app/pricing).

- [Bitly](https://bitly.com): USD 10/account/month, annual billing. Core USD 10 a month, annual billing only (USD 120 a year): 100 links, 5 QR codes, 5 landing pages a month, 30 days of click data. Growth USD 29 annual or USD 35 monthly is marked Recommended and includes a custom domain, branded links and bulk creation; Premium USD 199 annual or USD 300 monthly; Teams quote. Free plan shows ads. Owned by Spectrum Equity. [Pricing](https://bitly.com/pages/pricing).
  [Pricing tiers, organization and product reasons](../products/bitly.md).
- [Rebrandly](https://www.rebrandly.com): USD 11/account/month, annual billing. Essentials USD 11 a month on annual billing or USD 16 monthly (250 links, 250 QR codes, 2 custom domains). Professional USD 32 annual or USD 39 monthly is marked Recommended; Growth USD 149 annual or USD 179 monthly; Enterprise quote. Rebrandly and IntelligenceBank announced a combination under Radiate in November 2026. [Pricing](https://www.rebrandly.com/pricing).
  [Pricing tiers, organization and product reasons](../products/rebrandly.md).
- [Short.io](https://short.io): USD 5/account/month, monthly billing. Hobby USD 5 a month or USD 50 a year (7 domains, 100,000 tracked clicks a month); Pro USD 18 or USD 180; Team USD 48 or USD 480 is marked Most popular; Enterprise USD 148 or USD 1,480 with SSO and raw click export. Free plan: 1 user, 5 domains, 1,000 branded links. Operated by Short.cm Inc. [Pricing](https://short.io/pricing).
  [Pricing tiers, organization and product reasons](../products/short-io.md).
- [TinyURL](https://tinyurl.com): USD 9/account/month, annual billing. Pro USD 9 a month on annual billing (USD 108 a year) or USD 11 monthly: 125 links a month with extra links at USD 1.50 per 10, unlimited tracked clicks, 3 branded domains. Bulk 50K USD 69 annual or USD 83 monthly. Enterprise quote, starts at USD 3,999 a year. A 40 percent first-year promotion was excluded. [Pricing](https://tinyurl.com/app/pricing).
  [Pricing tiers, organization and product reasons](../products/tinyurl.md).

### Kutt — A

MIT license pinned at the observed commit; the repository has no enterprise directory and the README states no paid editions. The kutt.to Premium tiers are a hosted service with higher quotas (links a month, tracked stats, domains), so quotas, not code, are what is purchased. Self-hosted instances are bounded by operator capacity only.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/thedevs-network/kutt/blob/029da42b2459693681886665589fd9512d6b473c/LICENSE), [edition evidence](https://github.com/thedevs-network/kutt/blob/029da42b2459693681886665589fd9512d6b473c/README.md), [hosting](https://kutt.to/premium), [repository](https://github.com/thedevs-network/kutt).

[Sponsors, requirements, installation options, pricing and product profile](../products/kutt.md).

Service costs/limits: kutt.to hosted Premium plans (Silver to Platinum, Enterprise on request) sell quotas and support; they are service costs, not code gates.

Repository: pushed 2026-10-19T07:55:33Z; latest commit 2026-10-19T07:55:32Z; latest published release v3.2.6 (2026-07-05T10:38:58Z). Quick analysis: 6.4/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Bitly → Kutt: **partial**. Covers short links, custom domains, link passwords and expiry, per-link statistics, API and OIDC login. No QR codes, landing pages, bulk creation or team workspaces identified in the README; the shlink-importer reads Kutt, not the reverse. Recreate links by API; domain TLS certificates are the operator's job. [1](https://github.com/thedevs-network/kutt/blob/029da42b2459693681886665589fd9512d6b473c/README.md) [2](https://bitly.com/pages/pricing)
- TinyURL → Kutt: **partial**. Covers custom aliases, custom domains, link expiry, per-link statistics and an API; small teams can run it with SQLite. No bulk link tool or QR codes identified; TinyURL tracked-click volumes and SLA do not carry over. [1](https://github.com/thedevs-network/kutt/blob/029da42b2459693681886665589fd9512d6b473c/README.md) [2](https://tinyurl.com/app/pricing)

### Shlink — A

MIT license pinned at the observed commit (copyright Alejandro Celaya); no enterprise directory, edition comparison or paid module found. The REST API server is the deployable core; the browser UI is the separate MIT shlink-web-client or shlink-dashboard (v0.3.3, adds user accounts and roles). QR code generation was removed from the server in 5.0 and lives in those web clients. No hosted offer found.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/LICENSE), [edition evidence](https://getshlink.org/), [hosting](https://getshlink.org/documentation/install-docker-image/), [repository](https://github.com/shlinkio/shlink).

[Sponsors, requirements, installation options, pricing and product profile](../products/shlink.md).

Repository: pushed 2026-11-22T12:18:47Z; latest commit 2026-11-22T12:18:47Z; latest published release v5.1.9 (2026-11-21T08:32:34Z). Quick analysis: 6.6/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Bitly → Shlink: **partial**. Covers branded short links on your own domains, tags, visit analytics with geolocation, API keys and a REST API; the importer reads the Bitly API v4 with an access token. No equivalent found for Bitly landing pages, link-in-bio, digital business cards or Bitly Assist. QR codes moved out of the server in Shlink 5.0 into shlink-web-client and shlink-dashboard. Team permissions come from API key roles or the pre-1.0 shlink-dashboard (v0.3.3). Operator provides the database, GeoLite2 key and hosting. [1](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/CHANGELOG.md) [2](https://getshlink.org/) [3](https://github.com/shlinkio/shlink-importer/blob/main/README.md) [4](https://github.com/shlinkio/shlink-dashboard/blob/main/README.md) [5](https://bitly.com/pages/pricing)
- Rebrandly → Shlink: **partial**. Covers branded domains, tags, per-link visit analytics, redirect rules (including date, device and geography conditions) and an API. No Rebrandly import path found; use CSV with Long URL and Short code columns, or the API. No equivalent found for Rebrandly link galleries, conversion tracking, HubSpot integration or SOC 2 and HIPAA attestations. [1](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/CHANGELOG.md) [2](https://getshlink.org/) [3](https://github.com/shlinkio/shlink-importer/blob/main/README.md) [4](https://www.rebrandly.com/pricing)
- Short.io → Shlink: **partial**. Custom domains, QR (via web clients), geolocated visit statistics, redirect rules by device and location, and an API are covered. Short.io password protection, link cloaking, deep links, end-to-end encryption and raw click export to S3 have no identified equivalent. No Short.io import in shlink-importer; use CSV or API. [1](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/CHANGELOG.md) [2](https://getshlink.org/) [3](https://github.com/shlinkio/shlink-importer/blob/main/README.md) [4](https://short.io/pricing)

### Sink — A

AGPLv3 LICENSE pinned at the observed commit with no ee directory or edition split; README states AGPL-3.0-only for the whole repository. Aimed at individuals and small teams; the README points business needs such as multi-user to a separate managed service (S.EE), so authentication is a single site token, not accounts. Runs only on Cloudflare (Workers or Pages), which is an infrastructure dependency, not a feature gate.

License: AGPL-3.0-only; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/LICENSE), [edition evidence](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md), [hosting](https://docs.sink.cool/), [repository](https://github.com/miantiao-me/Sink).

[Sponsors, requirements, installation options, pricing and product profile](../products/sink.md).

Service costs/limits: Runs on Cloudflare Workers or Pages and needs D1 and KV, with Analytics Engine for statistics; these are Cloudflare account services with their own free-tier and paid limits.

Repository: pushed 2026-10-27T06:01:00Z; latest commit 2026-10-27T05:00:10Z; latest published release v0.3.1 (2026-09-27T04:13:04Z). Quick analysis: 5.7/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Short.io → Sink: **partial**. Overlaps on device and country routing, expiry, passwords, QR codes and analytics on your own domain. No multi-user workspaces, deep links or SSO identified; hosting requires a Cloudflare account. Import by JSON or API after exporting from Short.io. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) [2](https://docs.sink.cool/) [3](https://short.io/pricing)
- TinyURL → Sink: **partial**. Serverless Cloudflare deployment with custom slugs, QR codes, expiry, passwords, device and country routing and analytics. Single site-token login (no team accounts) and Cloudflare-only hosting; no TinyURL import path, so use the JSON import after exporting links. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) [2](https://docs.sink.cool/) [3](https://tinyurl.com/app/pricing)

### YOURLS — A

MIT license pinned at the observed commit (copyright The YOURLS Contributors); community project with no paid edition or hosted offer found. Core is a single-instance shortener with stats, an API and a plugin system; capabilities such as QR codes, multiple domains or teams depend on plugins or are not documented in core.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/YOURLS/YOURLS/blob/84f9ac0b91b5c987bf4cd87da458556904f8a4dd/LICENSE), [edition evidence](https://yourls.org/), [hosting](https://yourls.org/docs/), [repository](https://github.com/YOURLS/YOURLS).

[Sponsors, requirements, installation options, pricing and product profile](../products/yourls.md).

Repository: pushed 2026-11-29T14:26:34Z; latest commit 2026-11-29T14:26:31Z; latest published release 1.10.6 (2026-08-30T08:24:15Z). Quick analysis: 6.6/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- TinyURL → YOURLS: **partial**. Suits a plain shortener: custom keywords and stats on one domain with a plugin ecosystem. Core docs list one site URL with no branded multi-domain or QR support; TinyURL branded domains, bulk volumes and analytics history need plugins or are not provided. shlink-importer can read YOURLS if you later move to Shlink. [1](https://yourls.org/) [2](https://yourls.org/docs/) [3](https://github.com/shlinkio/shlink-importer/blob/main/README.md) [4](https://tinyurl.com/app/pricing)

### Dub — C

LICENSE.md pinned at the observed commit: AGPLv3 except apps/web/app/(ee) and the dashboard (ee) folder, which fall under the Dub.co Commercial License allowing production use only with an Enterprise subscription. The ee tree contains conversion tracking, third-party integrations, SAML and SCIM, link import workers and domain verification and renewal jobs, so conversion tracking and migration workflows depend on commercial code. Classified C. OSI status describes the AGPL core only. The repository is now dubinc/dub.link (dubinc/dub redirects) and a 2026-10-26 commit titled Simplify Dub deleted about 373,000 lines; the README now describes Dub Links only.

License: AGPL-3.0-only; identified core OSI: yes; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/LICENSE.md), [edition evidence](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/apps/web/app/(ee)/README.md), [hosting](https://dub.co/docs/self-hosting/guide), [repository](https://github.com/dubinc/dub.link).

[Sponsors, requirements, installation options, pricing and product profile](../products/dub.md).

Paid restrictions: Conversion tracking and attribution endpoints (track, events, customers, Stripe, Shopify, HubSpot, Google Ads integrations), SAML SSO and SCIM are in commercially licensed (ee) folders; Bitly, Rebrandly, Short.io and CSV import workers and domain verification cron jobs are in the commercially licensed (ee) folder; Production use of ee code requires a Dub Enterprise subscription; hosted plan limits (links, events, domains, users) apply only to the vendor cloud

Service costs/limits: Self-host guide needs Tinybird, Upstash Redis and QStash, a MySQL database (PlanetScale or Railway), Vercel and Cloudflare R2 or AWS S3; Docker is not supported by the guide.

Repository: pushed 2026-10-27T02:24:37Z; latest commit 2026-10-26T16:39:24Z; latest published release unverified or unavailable (n/a). Quick analysis: 5.3/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Bitly → Dub: **partial**. AGPL core offers links, custom domains, tags, folders, an API, analytics and QR codes through the web app and API; Bitly import endpoints exist but the import and domain verification workers sit in commercially licensed ee code, as do conversion tracking and SSO. Self-hosting needs Tinybird, Upstash, MySQL and Vercel, and Docker is not supported by the guide. Does not replace Bitly landing pages or digital business cards. [1](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/apps/web/app/(ee)/README.md) [2](https://dub.co/pricing) [3](https://dub.co/docs/self-hosting/guide) [4](https://bitly.com/pages/pricing)
- Rebrandly → Dub: **partial**. Closest on workspaces, link folders, tags, UTM handling and analytics; Rebrandly import exists but its worker is in the ee folder. Conversion tracking is ee as well. Rebrandly SOC 2, HIPAA and SCIM commitments are not provided by self-hosting the AGPL core. [1](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/apps/web/app/(ee)/README.md) [2](https://dub.co/pricing) [3](https://dub.co/docs/self-hosting/guide) [4](https://www.rebrandly.com/pricing)
- Short.io → Dub: **partial**. Custom domains, link expiry, geo and device targeting, QR codes and click analytics map to the AGPL core; a Short.io import worker exists but sits in the ee folder. Short.io per-domain E2E encryption and link cloaking were not identified in Dub. [1](https://github.com/dubinc/dub.link/blob/6b463b4bdd9ed2fd9aa416f67b5b77d317b1471e/apps/web/app/(ee)/README.md) [2](https://dub.co/pricing) [3](https://dub.co/docs/self-hosting/guide) [4](https://short.io/pricing)

[Category research and unresolved questions](../../research/categories/url-shortening.json) · [Research audit](../../research/audits/url-shortening.md) · [Sourced claims](../../research/claims/url-shortening.jsonl)
