> Temporary paths normalized; local setup omitted.

# rivet research audit
Checked 2026-12-02. Public primary sources only; facts separated from assessments.

## Chronological research actions
1. Resolved rivet-gg/rivet and rivet.gg through redirects to rivet-dev/rivet and rivet.dev (HTTP 301).
2. Captured repository evidence and ran rsx quick (6.6, passed).
3. Tree scan for ee, enterprise, coss, commercial and license paths: only a root LICENSE and vendored third-party licenses.
4. Read the pricing page: cloud plans, Actor Node prices and an Enterprise Edition for self-hosted and BYOC; no license terms for it (tier B, flagged).
5. Read the self-hosting page: object store only; no one-click option.
6. Persisted the profile and claim ledger; checked four distinct pricing roles, exactly three product reasons and numeric price rules.
7. Searched the web for Rivet founders and funding: Y Combinator and a16z Speedrun pages found; aggregator totals (CB Insights, Everydev) conflict, so not used.
8. Read ycombinator.com/companies/rivet: Winter 2023, founded 2023, founders Kissel and Flurry, no funding text. Read speedrun.a16z.com/companies/rivet: Residency002, no amounts (details behind sign-up).
9. Read rivet.dev/pricing footer and structured data: legal name Rivet Gaming, Inc.; 'Backed by Y Combinator, a16z Speedrun'. rivet.dev/about returned the same site data without founding text. No Delaware or registry filing opened.
10. Read rivet.dev/enterprise: Enterprise Edition (FoundationDB persistence, multi-tenant SQLite backup, PITR, forking, ACLs, ClickHouse analytics, OpenTelemetry integration, alert rules, Kubernetes manifests, air-gapped hardening, priority support and SLA); no license terms or price. Repository contents API tree (4,279 paths): no LICENSE other than Apache-2.0 root and vendored third-party; no FoundationDB, ClickHouse, ACL, PITR or multi-tenant backup code outside a migrator backup file. Self-hosting FAQ states open code runs with no usage limits.
11. Tier check against docs/methodology.md: open Apache-2.0 code is a complete actor runtime; the Enterprise Edition withholds administration, access control, backup and compliance extras, which matches tier B.

Public sources read: https://github.com/rivet-dev/rivet, https://github.com/rivet-dev/rivet#what-is-rivet, https://github.com/rivet-dev/rivet/tree/a3970853120b1f7ef6df5fe03b64b3ec5b9032cb, https://www.rivet.dev/docs/self-hosting, https://www.rivet.dev/pricing, https://www.ycombinator.com/companies/rivet, https://speedrun.a16z.com/companies/rivet, https://www.rivet.dev/enterprise, https://github.com/rivet-dev/rivet/tree/HEAD
