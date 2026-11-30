# Document sharing and data rooms

Share documents through tracked links and secured virtual data rooms, with page-level analytics and access controls for fundraising, sales and deal work.

Audience: Founders raising capital, sales and business development teams, investor relations, and legal and finance teams running diligence or transactions. Used by teams sending sensitive documents to outside parties for fundraising, sales or transactions; narrower than agreement or file-exchange workflows used across every department. Buying intent differs from file transfer (delivering large files), document management (internal records) and e-signature (executing agreements): the purchase is visibility and control over external readers, such as page-level analytics, expiry, watermarks, NDA gates and data room permissions.

Use-case sources: [1](https://www.docsend.com/pricing/), [2](https://www.digify.com/pricing), [3](https://www.papermark.com/pricing), [4](https://www.datasite.com/en/company/about).

- [Ansarada](https://www.ansarada.com): entry amount unverified/quote, quote billing. Instant quote builder; room is free to set up and prepare, payment when it goes live or after 90 days. Data overage billed at peak usage; prices exclude GST. Owned by Datasite since September 2024. [Pricing](https://www.ansarada.com/pricing).
  [Pricing tiers, organization and product reasons](../products/ansarada.md).
- [Datasite](https://www.datasite.com): entry amount unverified/quote, quote billing. No public price or plan list; sales-led quote through Book a demo. Do not substitute third-party price estimates. [Pricing](https://www.datasite.com/en).
  [Pricing tiers, organization and product reasons](../products/datasite.md).
- [Digify](https://www.digify.com): USD 150/account/month, annual billing. Pro USD 150 a month billed annually (USD 200 monthly) for 1 user, 3 data rooms, 50 guests. Team USD 375 (Recommended), Business USD 1,500 a month annual; Enterprise custom. [Pricing](https://www.digify.com/pricing).
  [Pricing tiers, organization and product reasons](../products/digify.md).
- [DocSend](https://www.docsend.com): USD 10/seat/month, annual billing. Personal USD 10 per user per month on annual billing (USD 15 monthly); 1 user, 4 eSignatures a month. Advanced USD 150 a month with 3 users is marked Most Popular; Advanced Data Rooms USD 180 a month; custom plans via sales. Owned by Dropbox. [Pricing](https://www.docsend.com/pricing/).
  [Pricing tiers, organization and product reasons](../products/docsend.md).

### Coneshare — B

MIT root license pinned at observed commit with no enterprise directory in the tree. The pricing page states the community edition has the full core virtual data room (datarooms, watermarks, NDA gates, Q&A, page analytics, Dex SSO, unlimited seats); Pro adds directory sync, full white-labeling, audit log export and cross-document search, and Enterprise adds multi-tenancy and HA. Identity, audit and branding extras give tier B. Pro code is not in the public tree; the contents of the published image were not inspected.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/LICENSE), [edition evidence](https://www.coneshare.com/pricing), [hosting](https://github.com/coneshare/coneshare-compose/blob/main/README.md), [repository](https://github.com/coneshare/coneshare).

[Sponsors, requirements, installation options, pricing and product profile](../products/coneshare.md).

Paid restrictions: AD/LDAP and ADFS directory sync (Pro); Full white-labeling (Pro); Compliance audit log export (Pro); Cross-document full-text search (Pro); Multi-tenancy, HA clusters and air-gapped delivery (Enterprise)

Service costs/limits: Setup (USD 299 one time), managed BYOC (from USD 1,999 a year) and support (USD 150 an hour) are paid services, not code gates.; Needs an SMTP server, Postgres and Redis (bundled in Compose).

Repository: pushed 2026-11-30T02:43:15Z; latest commit 2026-11-30T02:42:52Z; latest published release v1.11.2 (2026-11-14T14:01:40Z). Quick analysis: 6.3/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Ansarada → Coneshare: **partial**. Covers a basic deal room (datarooms, Q&A, watermarks, NDA gates, analytics). Ansarada AI sorting and AI-Redact, task management, data gauge and its ISO 27001 and SOC 2 attestations have no equivalent identified. No migration path found; recreate rooms and user permissions. [1](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md) [2](https://www.coneshare.com/pricing) [3](https://www.ansarada.com/pricing) [4](https://www.ansarada.com/about)
- Datasite → Coneshare: **partial**. Suits small, self-run diligence rooms: datarooms, watermarks, NDA gates, Q&A and engagement analytics. Datasite market intelligence, AI diligence tools, managed services and the compliance certifications large transactions expect have no equivalent identified. Self-hosting shifts security responsibility to the operator. No data room export or import path verified. [1](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md) [2](https://www.coneshare.com/pricing) [3](https://www.datasite.com/en/company/about)
- Digify → Coneshare: **partial**. Datarooms, dynamic watermarks, NDA gates, Q&A and analytics are in the community edition. No equivalent found for Digify persistent protection after download or Screen Shield; SSO via Dex only, directory sync and audit export are Pro. No import path; recreate rooms. [1](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md) [2](https://www.coneshare.com/pricing) [3](https://www.digify.com/pricing)
- DocSend → Coneshare: **partial**. Community edition lists datarooms, dynamic watermarks, NDA gates, Q&A, page-by-page analytics, password, expiry and email verification, comparable to DocSend Advanced and data room tiers. No DocSend import or eSignature found; DocSend Salesforce integration has no listed equivalent. Compliance audit log export is Pro-only. Project is self-operated with Postgres, Redis and SMTP. [1](https://github.com/coneshare/coneshare/blob/77487b5f2e21a29f184ab1bad254eac159c096c6/README.md) [2](https://www.coneshare.com/pricing) [3](https://github.com/coneshare/coneshare-compose/blob/main/README.md)

### Papermark — C

Root license is AGPLv3 except ee and app/(ee), which fall under a commercial license allowing production use only with an Enterprise subscription. The ee README lists Data Rooms, Q&A Conversations and Advanced Permissions as Enterprise Edition features and non-ee UI components import ee modules, so the daily virtual-data-room workflow and plan limits depend on commercial code. Classified C. OSI status describes the AGPL core only.

License: AGPL-3.0-only; identified core OSI: yes; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/LICENSE), [edition evidence](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/ee/README.md), [hosting](https://www.papermark.com/pricing), [repository](https://github.com/papermark/papermark).

[Sponsors, requirements, installation options, pricing and product profile](../products/papermark.md).

Paid restrictions: Data rooms, Q&A conversations and advanced permissions are in commercially licensed ee folders; production use needs an Enterprise subscription; Plan limits (documents, links, data rooms) and enterprise SSO, workflows, templates and AI features are defined in ee code; Self-hosting is offered by the vendor only on the Enterprise plan

Service costs/limits: Self-host stack needs Postgres, S3 or Vercel Blob, Resend and Tinybird, which are separate paid or free-tier services.

Repository: pushed 2026-08-28T15:58:25Z; latest commit 2026-08-28T15:58:23Z; latest published release v0.22.0 (2025-12-06T12:44:04Z). Quick analysis: 5.5/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Digify → Papermark: **partial**. Covers link sharing, analytics and branded data rooms (data rooms need commercial ee code). No equivalent found for Digify persistent protection after download, Screen Shield or rights management. No import path; recreate rooms, permissions and links. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/ee/README.md) [3](https://www.papermark.com/pricing) [4](https://www.digify.com/pricing)
- DocSend → Papermark: **partial**. Shareable links, page-level analytics, custom domain and branding match the core DocSend loop; hosted Free and Pro plans show page-by-page analytics. DocSend data rooms, NDA gating, watermarking and group permissions correspond to Papermark Data Rooms features that sit in commercial ee code. No DocSend import found; re-upload documents and recreate links. Self-hosting needs Postgres, S3 or Vercel Blob, Resend and Tinybird; vendor offers self-hosting only on Enterprise. [1](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/README.md) [2](https://github.com/papermark/papermark/blob/ed19717ec02a1ac79aecf5569159aa9d2d869312/ee/README.md) [3](https://www.papermark.com/pricing)

[Category research and unresolved questions](../../research/categories/document-sharing.json) · [Research audit](../../research/audits/document-sharing.md) · [Sourced claims](../../research/claims/document-sharing.jsonl)
