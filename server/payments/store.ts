import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import { configureBachs } from './bachs.mjs'

export function paymentContext(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const config = useRuntimeConfig(event)
  const client = configureBachs(config)
  if (!client || !config.public.supabaseUrl || !config.public.supabaseAnonKey) {
    throw createError({statusCode: 503, statusMessage: 'Payments unavailable'})
  }
  const options = {auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false}}
  const db = createClient(config.public.supabaseUrl, config.supabaseSecretKey, options)
  return { config, client, db, options }
}

export async function recordPayment(
  db: ReturnType<typeof paymentContext>['db'], gateway: string, id: string, eventId: string,
  checkoutId: string, amount: string | number, currency: string, status: string, expiry?: string, chargeId?: string
) {
  const { data, error } = await db.rpc('marketplace_record_payment', {
    p_payment: id, p_gateway: gateway, p_event: eventId, p_transaction: checkoutId,
    p_amount: amount, p_currency: currency, p_status: status, p_expiry: expiry || null, p_charge: chargeId || null
  })
  if (error || !data) throw createError({statusCode: 503, statusMessage: 'Could not record payment'})
  return data
}
