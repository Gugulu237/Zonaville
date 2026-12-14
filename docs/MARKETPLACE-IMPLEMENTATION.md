# Zonaville marketplace | Phase 1 development preview

## Audit, 14 December 2026
Base: main at 81e453bf572774664e9b47fbd77f22029b30a62b. Nuxt 4/Vue, Pinia, Supabase JS, prefix-based French/English i18n. Legacy public paths /apartments, /portal, /blog, /about, /contact retained. Direct read-only SQL counted 5 published apartments, 3 properties (one available residential, one available land, one pending land), 5 blog posts, 0 Supabase Auth users. No reservations, payments, guest or calendar tables were found in this project's public schema. An independent booking dashboard may use a different data source; identify and export it before integrating. The existing booking modal generates an email request rather than a transactional reservation. Do not advertise real-time availability.

Critical release blocker: legacy dashboard used client-side hard-coded password and localStorage marker. All three legacy tables have public unrestricted ALL policies, so RLS alone does not protect writes. Rotate the old dashboard credential wherever reused. Audit legacy exact location disclosure, table grants, storage, and existing consumers before release.

## Implemented in this branch
- Existing brand asset and Guest House photography, bilingual marketplace homepage, responsive header, four category searches, server-read catalogue from real existing available rows, accent-insensitive neighbourhood search, price/area/guest filters, date preference with explicit non-confirmation notice. Legacy detail routes preserved.
- Category pages, local-device saved property IDs, listing wizard with category-specific fields, local draft persistence and preview. No fabricated data.
- Staging-gated Supabase account sign-in/sign-up, owner submissions pending moderation, own listing dashboard and administrator review. New public detail endpoint only returns published rows and no sensitive documents. No payment or instant-booking claims.
- Account, saved and wizard noindex; category metadata, canonicals and base sitemap entries. New detail sitemap, hreflang, city pages and legacy sitemap data-driven cleanup still pending.
- Draft SQL for additive marketplace listings and separate legacy security cutover; neither has been executed. Role assignment is server-managed app_metadata.zonaville_role=admin; ordinary users cannot assign themselves administrators. Existing admin routes remain but password-only access removed in this branch. Browser-admin UI is gated; legacy RLS cutover is essential before enablement.
- Existing site contents and URLs not deleted; the old homepage components remain available in repository.

## Local preview
git fetch origin
git switch marketplace/phase-1 (or git switch --track origin/marketplace/phase-1 on first use)
npm ci
npm run dev
Open http://localhost:2016/en and /fr. Keep existing .env unchanged; NUXT_PUBLIC_MARKETPLACE_ENABLED defaults false.
The shared live project was audited read-only. Do not set the flag with the live database.

## Staging prerequisites
Create/identify an isolated staging DB and take a verified backup of live data and booking-system exports first. Review SQL files in docs/database, generate actual CLI migration files with the installed Supabase CLI, apply and test there. Provision an approved administrator through trusted Supabase administrative tooling using app_metadata, not editable user_metadata. Verify legacy clients and URL content before migrating the production policies. Configure auth email confirmation and redirects. Use only a staging URL and public anon/publishable key in .env, then set NUXT_PUBLIC_MARKETPLACE_ENABLED=true. No service-role credential in frontend. Disable anonymous sign-ins, confirm RLS/grants and run database advisors.

## Phase plan and acceptance gates
1. Foundation: complete multi-organisation roles/membership, canonical geographic hierarchy, exact-location privacy, photo storage and moderation; test legacy data and admin security. Current preview includes individual ownership and city/region fields, not full agency roles or map search.
2. Accommodation: inventory by unit, date/rate calendars, transactional range exclusion for overlaps, quote/fee breakdown, requests, reservations, host reporting, legacy reservation import, cancellation/refunds and verified payment webhooks. Integrate existing booking source only after reconciliation.
3. Real estate: enquiries, appointments, inbox, leads, seller-declared land details, rental terms, map sync, photos, edit/renew lifecycle. Sale funds never collected online. Current new listing direct contact is disabled rather than simulated.
4. Trust and revenue: private verification storage, review audit trail, abuse reports, configurable packages, commission/settlement ledger and approved payment integrations; verify provider contracts first.
5. Growth: bilingual SEO, location landing pages, real listing sitemaps, notifications, search alerts, analytics and responsive performance.

## Test matrix before merging
- npm run build and desktop/mobile previews in both languages; category selection, URL filters, clear, search, saved persistence, draft reload, navigation, direct legacy URLs, empty/API failure states.
- No date should imply availability; no rental data should be invented. Published vs draft/pending/rejected rows; owner A cannot read B's private rows or publish; anonymous writes denied; only admin can moderate; normal account cannot access old admin dashboard or change old tables. Verify status transitions, exact locations and all legacy consumers.
- Verify 5 accommodation rows, 3 property rows and 5 blog posts remain intact in staging snapshot; do not assume these counts stay constant in live.
- Test noindex, canonical, sitemap, SSR, actual email confirmations, accessible labels, focus and keyboard, mobile dates.
- Current connector cannot run npm or access local browser; no build/e2e or SQL migration test has been performed. No deployment or production merge until these pass.

## Booking development increment
See [BOOKING-PHASE.md](BOOKING-PHASE.md) for the updated guesthouse detail, date propagation, staged unit and request workflows, SQL and acceptance tests. Production flags remain disabled and no legacy records have been changed.

## Real estate increment
See [REAL-ESTATE-PHASE.md](REAL-ESTATE-PHASE.md) for category-specific fields, draft/photo workflow, private Storage, enquiries, appointments and messaging. Staging feature flag defaults false.
