import {createClient} from '@supabase/supabase-js'
export default defineEventHandler(async event=>{
 const config=useRuntimeConfig(event)
 const id=getRouterParam(event,'id')
 if(String(config.public.marketplaceEnabled)!=='true'||!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw createError({statusCode:404,statusMessage:'Listing not found'})
 const c=createClient(String(config.public.supabaseUrl),String(config.public.supabaseAnonKey),{auth:{persistSession:false,autoRefreshToken:false}})
 const {data,error}=await c.from('marketplace_listings').select('id,category,property_type,title,title_fr,description,description_fr,city,neighborhood,region,price,area,bedrooms,max_guests,land_title,advance_months,image,updated_at').eq('id',id).eq('status','published').maybeSingle()
 if(error)throw createError({statusCode:503,statusMessage:'Catalogue unavailable'})
 if(!data)throw createError({statusCode:404,statusMessage:'Listing not found'})
 return {...data,source:'marketplace'}
})
