import { Bachs, BachsApiError, webhooks } from '@bachs/sdk'
import { cardPrice } from '../../shared/utils/deposit.mjs'

const refPrefix = 'zv_deposit_'
const idPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
const checkoutPattern = /^chk_[A-Za-z0-9_-]{1,180}$/
const paymentEvents = new Set(['collection.succeeded','collection.failed','checkout.completed','checkout.expired'])

export function configureBachs(config) {
  const mode = config.public.bachsMode
  const apiKey = config.bachsApiKey
  const production = mode === 'production'
  if (!['production','sandbox'].includes(mode) ||
      !apiKey?.startsWith(production ? 'sk_live_' : 'sk_sandbox_') ||
      !config.bachsWebhookSecret || !config.supabaseSecretKey) return null
  const site = config.bachsSiteUrl || ''
  if (site || production) {
    if (!URL.canParse(site) || !site.startsWith('https://') || new URL(site).origin !== site) return null
  }
  return {
    gateway: 'bachs_' + mode, site,
    sdk: new Bachs({ apiKey, environment: mode, maxRetries: 0, timeoutMs: 5000, logLevel: 'off' })
  }
}

export function validOrderRequest(id, body, cards) {
  return typeof id === 'string' && idPattern.test(id) && body && typeof body === 'object' &&
    Object.keys(body).every(key => ['method','locale'].includes(key)) &&
    ['en','fr'].includes(body.locale) &&
    (body.method === 'mobile_money' || (cards && body.method === 'card'))
}

function price(payment) {
  const card = payment.method === 'card'
  const amount = card ? cardPrice(payment.amount) : String(payment.amount)
  if (!['card','mobile_money'].includes(payment.method) || !amount || !Number.isSafeInteger(payment.amount) || payment.amount < 1 ||
      payment.currency !== (card ? 'EUR' : 'XAF') || Number(amount) !== Number(payment.charge_amount)) {
    throw new Error('Inconsistent deposit')
  }
  return { currency: payment.currency, amount }
}

export function checkoutRequest(payment, site) {
  const reference = refPrefix + payment.id
  const url = site && site + '/' + payment.locale + '/marketplace/account'
  return {
    pricing: price(payment),
    billing_currency: payment.currency,
    payment_method_types: [payment.method === 'card' ? 'USD_CARD' : 'MOMO_XAF'],
    reference,
    expires_in_minutes: 15,
    ...(url ? { success_url: url, cancel_url: url } : {})
  }
}

export function checkoutOrigin(checkoutUrl, gateway) {
  const url = new URL(checkoutUrl)
  const hosts = ['https://checkout.bachs.io']
  if (gateway === 'bachs_sandbox') hosts.push('https://sandbox-checkout.bachs.io')
  if (!hosts.includes(url.origin) || url.username || url.password || !/^\/c\/[A-Za-z0-9_-]+$/.test(url.pathname)) {
    throw new Error('Unexpected checkout address')
  }
  return url.origin
}

export async function openCheckout(client, payment) {
  const { sdk, site, gateway } = client
  const body = checkoutRequest(payment, site)
  // Replay the identical operation only inside the provider's 24-hour idempotency window.
  if (Date.now() - Date.parse(payment.created_at) >= 23 * 3600000) throw new Error('Reconcile checkout')
  let session
  try {
    session = await sdk.checkoutSessions.create(body, { idempotencyKey: body.reference })
  } catch (error) {
    // A definite validation rejection has no payable session. Timeouts and conflicts stay locked.
    if (error instanceof BachsApiError && !error.outcomeUnknown && [400,422].includes(error.statusCode)
        && payment.created && !payment.transaction_id) return null
    throw error
  }
  if (!checkoutPattern.test(session.checkout_id) || session.reference !== body.reference ||
      session.status !== 'open' || !Number.isFinite(Date.parse(session.expires_at)) || (payment.transaction_id && session.checkout_id !== payment.transaction_id)) {
    throw new Error('Unexpected Bachs checkout')
  }
  const origin = checkoutOrigin(session.checkout_url, gateway)
  return { session, origin }
}

export function readBachsEvent(raw, headers, secret) {
  const event = webhooks.constructEvent(raw, headers, secret)
  if (!paymentEvents.has(event.type) || event.account || !event.data.reference?.startsWith(refPrefix)) return null
  const paymentId = event.data.reference.slice(refPrefix.length)
  if (!idPattern.test(paymentId) || !checkoutPattern.test(event.data.checkout_id) ||
      !/^evt_[A-Za-z0-9_-]{1,200}$/.test(event.id)) throw new Error('Invalid Bachs event')
  return { ...event, paymentId }
}

function samePrice(source, expected) {
  return source.currency === expected.currency && typeof source.amount === 'string' &&
    /^\d{1,14}(?:\.\d{1,2})?$/.test(source.amount) && Number(source.amount) === Number(expected.amount)
}

// Only a signed event plus a matching independent API lookup can credit the deposit.
export function verifiedStatus(payment, event, session) {
  const { data, type } = event
  const expected = price(payment)
  if (payment.id !== event.paymentId || session.reference !== refPrefix + payment.id ||
      session.checkout_id !== data.checkout_id || data.reference !== session.reference ||
      (payment.transaction_id && payment.transaction_id !== session.checkout_id) ||
      !samePrice(session, expected) || !samePrice(data, expected)) return 'review'

  if (type === 'checkout.expired' || type === 'collection.failed') {
    // A declined attempt does not close Bachs checkout. Never open a second session yet.
    return ['expired','cancelled'].includes(session.status) &&
      !['processing','succeeded'].includes(session.payment_status) ? 'failed' : 'pending'
  }
  if (type === 'collection.succeeded' && (data.status !== 'SUCCEEDED' || !data.charge_id)) return 'review'
  if (type === 'checkout.completed' && (data.status !== 'completed' ||
      !['paid','succeeded'].includes(data.payment_status))) return 'review'
  if (session.status !== 'completed' || session.payment_status !== 'succeeded') {
    throw new Error('Awaiting Bachs confirmation')
  }
  const methods = payment.method === 'card' ? ['CARD', 'USD_CARD'] : ['MOBILE_MONEY', 'MOMO_XAF']
  if (session.payment_method && !methods.includes(session.payment_method)) return 'review'
  const charge = session.charge
  if (charge && ((charge.payment_method && !methods.includes(charge.payment_method)) ||
      charge.status !== 'succeeded' || !samePrice(charge, expected) ||
      (charge.checkout_id && charge.checkout_id !== session.checkout_id) ||
      (charge.amount_paid != null && !samePrice({amount:charge.amount_paid,currency:charge.currency},expected)))) return 'review'
  return 'paid'
}
