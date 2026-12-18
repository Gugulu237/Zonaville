# Zonaville booking deposits with Bachs

The host enters a whole FCFA deposit when accepting a stay. The database reserves the dates, locks the amount and prevents an overlapping confirmation. The amount must be positive and no greater than the quote. Approval and payment are separate. An unpaid accepted stay still reserves the unit. Expiry of a Bachs session does not cancel a stay. The app never charges the remainder automatically.

## Prepare an isolated sandbox

1. Use Node 24 and run `npm install` in the project. Stop any previous Nuxt process for this project with Ctrl+C first.
2. Use a separate Supabase staging project with confirmed email accounts for a host and guest. Keep the existing Guest House catalogue and existing external reservation system untouched. Review [the booking prerequisites](BOOKING-PHASE.md). For a clean staging project apply [foundation](database/marketplace-foundation.sql), [bookings](database/marketplace-bookings.sql) and [payments](database/marketplace-payments.sql) in that order. Skip migrations already applied. Keep `zonaville_private` outside the Data API exposed schemas. Use separate staging and live databases.
3. Create an approved test stay with one active unit. With a trusted database administrator, enrol just the approved test listing for Bachs. No host can opt in by editing a listing. Use the actual listing UUID in the following statement.

```sql
insert into public.marketplace_payment_listings (listing_id, gateway)
values ('<approved-stay-uuid>', 'bachs_sandbox');
```

4. Only after reconciling rates, units and external reservations, set `guesthouse_apartment_id` on the enrolment to an existing apartment ID such as `furnished_2br`. The apartment then uses that listing's real inventory, rates, fees, capacity and host. Unmapped apartments keep their email request form. Never use the same real apartment as two independent units.
5. In the [Bachs developer portal](https://docs.bachs.io/developer-portal/api-keys), use a sandbox key with **View payments** and **Create & charge**. No payout permissions are required. Register the HTTPS webhook destination `https://<your-staging-host>/api/payments/webhook` for `collection.succeeded`, `checkout.completed`, `collection.failed` and `checkout.expired`. Use the signing secret for this endpoint and environment. For local testing follow the [Bachs CLI forwarding guide](https://docs.bachs.io/developer-portal/local-testing) and forward to port 2016, path `/api/payments/webhook`. Run `bachs whoami` to verify sandbox mode, then `bachs listen --forward-to localhost:2016/api/payments/webhook`. Use the signing secret printed for that session locally. Restart Nuxt after changing it.
6. Merge the blank entries in [.env.example](../.env.example) into your ignored local `.env` or server secret settings. Preserve existing settings. Only use an isolated database for these tests.

| Setting | Value for staging |
| --- | --- |
| NUXT_PUBLIC_SUPABASE_URL, NUXT_PUBLIC_SUPABASE_ANON_KEY | Staging URL and publishable or anon key |
| NUXT_SUPABASE_SECRET_KEY | Server secret key of that same staging project |
| NUXT_PUBLIC_MARKETPLACE_ENABLED, NUXT_PUBLIC_MARKETPLACE_BOOKINGS_ENABLED | Both true |
| NUXT_PUBLIC_BACHS_MODE | sandbox |
| NUXT_BACHS_API_KEY | Server sandbox key |
| NUXT_BACHS_WEBHOOK_SECRET | Signing secret for this destination |
| NUXT_BACHS_SITE_URL | Staging HTTPS origin without a trailing slash. Leave blank for the localhost overlay. |
| NUXT_PUBLIC_BACHS_CARDS_ENABLED | true to test EUR cards after approval, otherwise false |

Keep secrets out of chat, public runtime settings, Git, URLs and screenshots. A server key can bypass RLS. Use a private deployment environment and restrict log access. Set server variables on the running Nitro process as well as locally. Never use a static-only deployment for checkout.

## Validate payment methods and settlement

Run `npm run check:bachs`. This reads checkout settings, mobile payment methods for Cameroon and the count of enrolled listings. It does not send funds, create a checkout or prove delivery of a webhook. A restricted key may require checking the settings in the Bachs dashboard.

- Mobile money uses the [MOMO_XAF method](https://docs.bachs.io/guides/checkout/checkout-sessions). The customer selects their network in the Bachs overlay. Verify MTN and Orange individually for this merchant.
- Cards are off by default. If approved, the card option shows EUR before launching the USD_CARD corridor with EUR pricing and billing. The FCFA deposit is converted at the [BEAC parity](https://www.beac.int/en/faqs/) of 655.957 FCFA per euro, rounded to the nearest euro cent. The balance is calculated from the original FCFA deposit. Verify [charge currencies](https://docs.bachs.io/guides/checkout/any-currency-checkout), limits and fees. The implementation expects the exact displayed charge. Verify merchant-paid fees before activation.
- An approved collection credits the merchant's Bachs balance. Confirm a supported destination, settlement currency, fees, timing and payout settings separately with Bachs. The [payout guide](https://docs.bachs.io/guides/payouts/global-payouts) does not list XAF bank deposits. The app cannot initiate withdrawals or disburse funds to hosts.

## Test before activation

Run `node --test tests/*.test.mjs`, `npm run build` and `npm run dev -- --host 127.0.0.1`. The SQL regression script in `tests/sql` is for a disposable PostgreSQL fixture with stub auth users only. Do not run it on a shared database.

1. Use two browsers. As the guest, sign in, check a quote and request a stay. In the host's account accept it with a deposit of 10,000 FCFA against a 32,500 FCFA total. The guest should see 22,500 FCFA remaining after the deposit.
2. In **My reservations**, test each enabled method on separate bookings. The card example is EUR 15.24. Use only [Bachs sandbox instruments](https://docs.bachs.io/integrate/sandbox). Verify the amount, fees, overlay origin and currency. Only a valid signed event matched to the expected reference, checkout, amount and currency via the API credits the deposit. Returning to the site or closing the overlay cannot mark anything paid.
3. Test a declined payment, closing and resuming the same checkout, expiry, duplicate requests and replayed notifications. An open checkout remains available for the same method for 15 minutes. A failed charge alone does not close it. Do not ask a guest who has been debited to pay again. Check Bachs first. Resend a missed webhook from Bachs.
4. Reconcile the Bachs reference `zv_deposit_<payment UUID>`, checkout ID, collection charge ID and amount with `marketplace_stay_payments` and the private `payment_events` audit log. Investigate pending, mismatched or late captures before accepting more money. Handle refunds, disputes, offline receipts, balance collection and cancellations manually. No automatic host payout or receipt email is sent.

For production, verify the shared database security cutover, reconcile existing bookings, verify merchant and bank activation, and complete sandbox acceptance first. Use the separate production secrets and public HTTPS origin, production webhook and `bachs_production` enrolments with mode `production`. Never repurpose sandbox enrolments. To pause new checkouts remove the relevant enrolments while leaving webhook configuration active for earlier payments.
