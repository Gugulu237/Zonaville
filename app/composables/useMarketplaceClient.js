import { createClient } from '@supabase/supabase-js'
let client
export function useMarketplaceClient() {
  const config=useRuntimeConfig()
  const enabled=String(config.public.marketplaceEnabled)==='true'
  function getClient() {
    if (!import.meta.client || !enabled) throw new Error('Marketplace accounts are not enabled')
    if (!client) client=createClient(config.public.supabaseUrl,config.public.supabaseAnonKey)
    return client
  }
  return {enabled,getClient}
}
