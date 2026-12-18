import { createClient } from '@supabase/supabase-js'
import { openCheckout, validOrderRequest } from '../../payments/bachs.mjs'
import { paymentContext, recordPayment } from '../../payments/store'

export default defineEventHandler(async event => {
  const { config, client, db, options } = paymentContext(event)
  const cfg = config.public
  if (String(cfg.marketplaceEnabled) !== 'true' || String(cfg.marketplaceBookingsEnabled) !== 'true') {
    throw createError({statusCode: 404})
  }
  const token = getHeader(event, 'authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) throw createError({statusCode: 401})
  const booking = getRouterParam(event, 'id')
  const body = await readBody(event)
  if (!validOrderRequest(booking, body, String(cfg.bachsCardsEnabled) === 'true')) {
    throw createError({statusCode: 400, statusMessage: 'Invalid deposit request'})
  }
  // Never attach the caller's token to the privileged payment client.
  const auth = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, options)
  const { data: { user }, error: authError } = await auth.auth.getUser(token)
  if (authError || !user || user.is_anonymous) throw createError({statusCode: 401})

  const { data: p, error } = await db.rpc('marketplace_begin_payment', {
    p_guest: user.id, p_booking: booking, p_gateway: client.gateway, p_method: body.method, p_locale: body.locale
  })
  if (error || !p) {
    throw createError({statusCode: error?.code === '42501' ? 403 : 409, statusMessage: 'Deposit unavailable'})
  }
  const save = (key: string, checkout: string, state: string, expires?: string) =>
    recordPayment(db, client.gateway, p.id, key, checkout, p.charge_amount, p.currency, state, expires)

  try {
    if (p.transaction_id) {
      const current = await client.sdk.checkoutSessions.get(p.transaction_id)
      if (current.reference !== 'zv_deposit_' + p.id || current.checkout_id !== p.transaction_id) {
        throw new Error('Unexpected checkout')
      }
      if (['expired','cancelled'].includes(current.status) &&
          !['processing','succeeded'].includes(current.payment_status)) {
        await save('expiry_' + p.id, p.transaction_id, 'failed')
        return { status: 'failed' }
      }
      if (current.status !== 'open' || ['processing','succeeded'].includes(current.payment_status)) {
        return { status: 'pending' }
      }
    }
    const checkout = await openCheckout(client,p)
    if (!checkout) {
      await save('rejected_' + p.id, 'rejected_' + p.id, 'failed')
      return { status: 'rejected' }
    }
    const { session, origin } = checkout
    const state = await save('create_' + p.id, session.checkout_id, 'pending', session.expires_at)
    if (state !== 'pending' || Date.parse(session.expires_at) <= Date.now()) return { status: state }
    return { status: 'open', checkoutUrl: session.checkout_url, origin }
  } catch {
    // Do not forward provider errors, auth headers or checkout tokens to the browser/logs.
    throw createError({statusCode: 503, statusMessage: 'Check the deposit status before retrying'})
  }
})
