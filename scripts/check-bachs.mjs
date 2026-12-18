// Read-only sandbox / production check. No checkout creation, payout or secret output.
import { existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { configureBachs } from '../server/payments/bachs.mjs'

if (existsSync('.env')) process.loadEnvFile('.env')
const env = process.env
const mode = env.NUXT_PUBLIC_BACHS_MODE
const cards = env.NUXT_PUBLIC_BACHS_CARDS_ENABLED === 'true'
const key = env.NUXT_BACHS_API_KEY
function issue(message) {
  process.exitCode = 1
  console.error('Check required - ' + message)
}
async function inspect() {
  const client = configureBachs({
    public:{ bachsMode:mode }, bachsApiKey:key, bachsSiteUrl:env.NUXT_BACHS_SITE_URL,
    bachsWebhookSecret:env.NUXT_BACHS_WEBHOOK_SECRET, supabaseSecretKey:env.NUXT_SUPABASE_SECRET_KEY
  })
  if (!client) return issue('Check mode, API key prefix, site origin and server keys. See docs/BACHS.md.')
  console.log('Bachs ' + mode + ' · read-only checks')
  if (env.NUXT_PUBLIC_MARKETPLACE_ENABLED !== 'true' || env.NUXT_PUBLIC_MARKETPLACE_BOOKINGS_ENABLED !== 'true') {
    issue('Marketplace bookings are disabled.')
  }
  const api = mode==='sandbox' ? 'https://sandbox-api.bachs.io' : 'https://api.bachs.io'
  async function get(path) {
    try {
      const result = await fetch(api+path,{headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(7000)})
      if (result.ok) return await result.json()
      issue('Bachs '+path.split('?')[0]+' returned HTTP '+result.status+'. Check permissions in the Bachs dashboard.')
    } catch { issue('Could not reach Bachs.') }
  }
  const settings = await get('/v1/accounts/checkout/settings')
  const enabled = settings?.enabled_payment_methods
  if (!enabled?.MOMO_XAF?.enabled) issue('Confirm XAF mobile money is enabled.')
  else console.log('XAF mobile money is enabled.')
  if (cards) {
    if (!enabled?.USD_CARD?.enabled || enabled.USD_CARD.currencies?.EUR === false) issue('Confirm euro cards are enabled.')
    else console.log('International card corridor is enabled. Verify EUR with a test checkout.')
  } else console.log('Cards are switched off in the app.')
  if (settings?.fee_preference !== 'org_pays') issue('Confirm fee handling. Test the exact amount the guest pays.')
  const methods = await get('/v1/payment-methods/rails?payment_method=MOBILE_MONEY&currency=XAF&country_code=CM')
  const names = methods?.rails?.filter(r=>r.active).map(r=>String(r.name||r.id).replace(/[^a-zA-Z0-9 _.-]/g,''))
  if (!names?.length) issue('No active Cameroon mobile payment methods returned.')
  else console.log('Active Cameroon mobile payment methods reported by Bachs - '+names.join(', '))
  console.log('Verify both MTN and Orange in the checkout itself.')
  const url = env.NUXT_PUBLIC_SUPABASE_URL
  if (!url || !env.NUXT_PUBLIC_SUPABASE_ANON_KEY) return issue('Missing Supabase project URL or browser key.')
  const db = createClient(url,env.NUXT_SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}})
  const {error,count} = await db.from('marketplace_payment_listings').select('listing_id',{count:'exact',head:true}).eq('gateway',client.gateway)
  if (error || !count) issue('Check payment migration, server key and inventory enrolment for this mode.')
  else console.log('Enrolled listings in this mode - '+count)
  console.log('Confirm webhook delivery with a signed sandbox transaction. These checks do not move money.')
}
inspect().catch(()=>issue('Unable to complete checks. Verify settings without sharing secrets.'))
