import { readBachsEvent, verifiedStatus } from '../../payments/bachs.mjs'
import { paymentContext, recordPayment } from '../../payments/store'

export default defineEventHandler(async event => {
  const { config, client, db } = paymentContext(event)
  const raw = await readRawBody(event, false)
  if (!raw || raw.length > 256 * 1024) throw createError({statusCode: 400})
  let hook
  try {
    hook = readBachsEvent(raw, getRequestHeaders(event), config.bachsWebhookSecret)
  } catch {
    throw createError({statusCode: 400, statusMessage: 'Invalid webhook'})
  }
  if (!hook) return {received: true}
  const { gateway, sdk } = client
  const { data: payment, error } = await db.from('marketplace_stay_payments')
    .select('id,transaction_id,amount,charge_amount,currency,method')
    .eq('gateway',gateway).eq('id',hook.paymentId).maybeSingle()
  if (error || !payment) throw createError({statusCode: 503, statusMessage: 'Payment unavailable'})
  try {
    const session = await sdk.checkoutSessions.get(hook.data.checkout_id)
    const state = verifiedStatus(payment, hook, session)
    await recordPayment(db, gateway, payment.id, hook.id, hook.data.checkout_id,
      hook.data.amount, hook.data.currency, state, undefined, hook.data.charge_id)
  } catch {
    // Bachs retries a 5xx if its read model or the database isn't ready yet.
    throw createError({statusCode: 503, statusMessage: 'Verification pending'})
  }
  return {received: true}
})
