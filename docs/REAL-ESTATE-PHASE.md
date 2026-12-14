# Real-estate marketplace increment

## Functionality
Progressive listing form now collects optional division/subdivision, public landmarks, bathroom count, furnishing, rental deposit and agency fee, land documentation declarations, plot boundaries, road access, utilities, topography and infrastructure. Currency remains FCFA. No private ownership documents are uploaded through this form. Existing listing URLs remain.

When NUXT_PUBLIC_MARKETPLACE_ENABLED and NUXT_PUBLIC_MARKETPLACE_REAL_ESTATE_ENABLED are both true on isolated staging:
- Save to a server draft, edit/reopen drafts, upload multiple JPEG/PNG/WebP images, browser raster conversion to JPEG (max 1600 px), order photos, choose first as cover, remove photos, preview and submit. A moderator reviews the full listing and images before publication. Withdraw published content before editing. Mark sold/rented or archive. No invented listings.
- Private Storage bucket with owner/reviewer policies and public read only for referenced photos of published listings; stable image proxy verifies JPEG signature, sets no-sniff and uses short cache. Admin signed previews expire. Production needs file content scanning, rate limits, quotas and orphan file cleanup; browser conversion alone is not security enforcement.
- Real estate listing enquiry and viewing request. Future appointment proposed in Cameroon time. Owner accepts/declines, manages lead status, and sends internal replies; customer sees own enquiries and closes them. Database row policies restrict messages to participants. No real estate payments, legal title guarantee or external notification delivery.
- Existing legacy listing paths retain existing contact methods. New detail page offers gallery, category details, clear legal disclaimer.

## Activation
Apply reviewed docs/database/marketplace-real-estate.sql in staging AFTER foundation, legacy security cutover and booking schema, using actual Supabase migration workflow. Confirm zonaville_private is not exposed. Keep production flags false until tested. No live schema or record changes performed.

## Acceptance gates
Run node --test tests/*.test.mjs and npm run build; both languages and mobile.
1. Auth owner A creates a draft, adds/reorders/removes actual test photos, submits. Owner B cannot read A's drafts/files, mutate A's status or attach another owner's path. Anonymous cannot access draft photos. Admin reviews, publishes; anonymous can read only published listed photo. Withdraw -> photo URL ceases to serve after short cache. Confirm no public storage bucket, test spoofed MIME and missing file, upload limits and cleanup. Inspect security advisors.
2. Owner cannot publish without review; pending draft frozen. Admin reviews image + category. Archived, sold, rented excluded from new catalogue. Verify category-specific field constraints and price formatting.
3. Customer A submits inquiry or future viewing, customer B cannot see A's lead or message, unrelated owner cannot reply, sender cannot be forged. Owner A can accept/reject a viewing and change lead state. Customer may only close their own lead. Closing prevents further replies. Duplicate open enquiry limited by DB unique index. Race message/closing and rate-limit handling need validation.
4. Verify public SSR metadata and noindex private pages, browse legacy URLs, no changed historical records.

## Deferred
Organisation team permissions, agency verification, legal document upload/review, maps, server-side abuse limits, notification delivery, subscriptions/payments/settlements and remaining SEO remain separate tasks. The feature flag prevents unfinished transactional features from being exposed on production.
