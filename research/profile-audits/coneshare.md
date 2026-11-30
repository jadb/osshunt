> Temporary paths normalized; local setup omitted.

# Coneshare research audit
Checked 2026-11-30. Public primary sources only; facts separated from assessments.

## Chronological research actions
1. Candidate found through repository search for DocSend alternatives and virtual data rooms.
2. `capture-github.py` for coneshare/coneshare and coneshare/coneshare-compose: HEAD 77487b5f2e21a29f184ab1bad254eac159c096c6, MIT detected and pinned, latest release v1.11.2 (2026-11-14), not archived.
3. `rsx analyze coneshare/coneshare --mode quick --json`: overall 6.3/10, balanced policy passed.
4. Read README, CHANGELOG, CONTRIBUTING; repository tree has one LICENSE and no enterprise directory, license key or edition folder; Pro and Enterprise code is not in the tree.
5. Pricing page fetched as text and in a rendered browser: Community free (MIT), services, Pro USD 2,999 a year and Enterprise from USD 9,999. Compare table icons read from the rendered DOM: full-text search, AD/LDAP and ADFS, compliance audit log and full white-labeling are Pro-only; Dex SSO, watermarks, NDA gates and Q&A are Community.
6. Read Compose repository README, Compose file and env template for requirements.

## Source review and decisions
- Tier B: paid extras are identity, audit-export and white-label (enterprise administration); core virtual data room is MIT. Cross-document full-text search is Pro-only on the compare table; it is not treated as daily external-sharing workflow. The delivery mechanism and contents of the published Docker image versus the Pro build were not inspected.
- hostedOffer false: managed BYOC runs in the customer's own cloud account; no vendor SaaS found.
- One-click install: none found (install script and Compose only).
- Legal entity, funding and ownership unknown. Repository created 2025-09-13; feature depth is first-party description, not tested here.
