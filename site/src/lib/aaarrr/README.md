# AAARRR browser modules

Client modules for consent, analytics, newsletter signups, and feature flags
from commit `e1d3570d` of the AAARRR stack web app.

## Module status

- **Unchanged upstream copies:** `identity.ts`, `variant.ts`, `waitlist.ts`,
  `../../public/aaarrr.js`.
- **Site-adapted consent modules (dependency-free UI):** `consent-core.ts`,
  `consent-banner.ts`, and `consent.ts` (adds inflight request dedupe and an
  offline `fallback` parameter for static CI builds).

## Wiring

- Config: `src/lib/brand-stack.ts`
- Layouts: `src/layouts/Base.astro`, `src/layouts/Page.astro`
- Components & islands: `src/components/ConsentBanner.astro`,
  `src/components/Headline.astro`, `src/components/Newsletter.astro`,
  `src/components/islands/ConsentManager.tsx`,
  `src/components/islands/NewsletterForm.tsx`

## Update procedure

1. Copy `identity.ts`, `variant.ts`, `waitlist.ts`, and `aaarrr.js` directly
   from upstream.
2. Port upstream changes into `consent-core.ts`, `consent-banner.ts`, and
   `consent.ts` without overwriting the dependency-free helpers or `fallback`.
3. Run `pnpm run build` and `pnpm run test:e2e` in `site/`, then verify banner,
   signup, and headline swap on a live `osshunt.com` origin.
