# Booking phase: local preview and isolated staging

## Changes
- Guest House detail page: real catalogue photos, responsive layout, accessible gallery controls, original details and Airbnb link, date and guest inputs, estimated nightly subtotal, email request. A mailto opens a draft; there is no confirmation or payment.
- Search dates and guests travel from stay results to the listing.
- Marketplace accommodation units: independent inventory, rate, cleaning fee, guest capacity, min/max nights, activation. Host can add or edit units and block external bookings or maintenance dates. Customer can check a dated quote, submit a request, view own requests and cancel pending ones. Host can confirm or decline requests. A pending request never blocks the unit.
- Server-side database trigger calculates trusted price and binds the authenticated actor. A PostgreSQL GiST exclusion constraint prevents intersecting confirmed or blocked intervals for the same unit; adjacent intervals are allowed. No customer can set confirmed status directly. Confirmation rechecks availability; quote is not a hold. No card, MoMo, escrow or payment record is created.
- Current price model is fixed nightly rate plus an optional disclosed cleaning fee in integer FCFA, not dynamic seasonal rates, tax handling or commissions. No online payments, notifications, confirmed cancellation/refunds, channel syncing or imported Guest House availability yet.
- Unit availability is available for signed-in customers once enabled; public listing visitors see indicative rates only. Separate legacy inventory has no real-time guarantee. Never create parallel bookable units for existing Guest House properties before reconciling all external reservations.

## Gate
Default NUXT_PUBLIC_MARKETPLACE_ENABLED=false and NUXT_PUBLIC_MARKETPLACE_BOOKINGS_ENABLED=false. Keep both false with the shared live database. New Guest House detail and estimate are previewable without these flags.
For isolated staging only: restore a verified backup into staging, apply reviewed marketplace-foundation.sql and legacy-security-cutover.sql and marketplace-bookings.sql using the Supabase CLI migration workflow. Ensure zonaville_private is not a Data API exposed schema. Provision approved Supabase Auth test users/administrator; verify the older admin code, RLS and storage policies. Set the flags and staging URL/key in local .env, not production. Do not put service credentials in the client. No changes made to live DB by this branch.

## Acceptance tests (staging)
Run node --test tests/stay-dates.test.mjs and npm run build.
1. Verify original apartment detail, navigation, gallery, both languages, mobile layout, availability disclaimer and email draft.
2. Create isolated test host A/B, guest A/B; publish a test stay, add two units. Anonymous users can see active published units but cannot read bookings or invoke the quote RPC. No other provider can see private units/requests or change their statuses. Test using real role sessions, not postgres.
3. Quote 2 nights at 15,000 FCFA + 2,500 FCFA cleaning: 32,500 FCFA. Reject forged total, negative/invalid dates, excess capacity, anonymous user, self-booking, and direct confirmed insert. Verify duplicate pending request error.
4. Two independent guests request overlapping dates; both requests can exist. Submit parallel confirmations using separate sessions: only one overlapping confirmed row may commit. Confirm another unit for the same dates; allow check-in on the previous check-out day. Block dates, reject intersecting confirmation; release block and quote again. Verify owner/guest allowed transitions only. Test changes to unit rate, capacity or publication between quote/request/confirmation. Test quote/request race and lost connection recovery.
5. Check indexes, grants, RLS, RPC exposure, SQL function search paths and Supabase security advisors. Do not deploy if tests fail. The SQL has not been executed in this session; no claim of tested concurrency.
6. Identify and export the existing separate reservation system before importing existing guests or enabling Guest House online inventory. Test payment webhooks and reconciliation before any payments are added.

## Remaining phases
Agencies, geographic hierarchy, photo upload and moderation, internal messages, property enquiries and visits, favourites sync, seasonal pricing, availability-based result filtering, calendar visualisation and channel syncing, payments/settlement, verification, SEO city landing pages and bilingual notifications remain.

## Bachs deposit extension

The sections above describe the original booking-only phase. [Bachs deposits](BACHS.md) adds optional host-selected deposits for explicitly enrolled stays, with signed and independently checked payment notifications. The extension is off by default.
