import {createClient} from '@supabase/supabase-js'
export default defineEventHandler(async event=>{
 const cfg=useRuntimeConfig(event)
 const id=getRouterParam(event,'id')
 if(String(cfg.public.marketplaceEnabled)!=='true'||String(cfg.public.marketplaceBookingsEnabled)!=='true'||!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw createError({statusCode:404,statusMessage:'Units not found'})
 const c=createClient(String(cfg.public.supabaseUrl),String(cfg.public.supabaseAnonKey),{auth:{persistSession:false,autoRefreshToken:false}})
 const {data,error}=await c.from('marketplace_units').select('id,name,nightly_rate,cleaning_fee,max_guests,min_nights,max_nights').eq('listing_id',id).eq('active',true).order('nightly_rate').limit(100)
 if(error)throw createError({statusCode:503,statusMessage:'Units unavailable'})
 return data||[]
})
