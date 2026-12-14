import {createClient} from '@supabase/supabase-js'
export default defineEventHandler(async event=>{
 const cfg=useRuntimeConfig(event),id=getRouterParam(event,'id'),index=Number(getRouterParam(event,'index'))
 if(String(cfg.public.marketplaceEnabled)!=='true'||String(cfg.public.marketplaceRealEstateEnabled)!=='true'||!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!Number.isInteger(index)||index<0||index>19)throw createError({statusCode:404,statusMessage:'Photo not found'})
 const c=createClient(String(cfg.public.supabaseUrl),String(cfg.public.supabaseAnonKey),{auth:{persistSession:false,autoRefreshToken:false}})
 const {data,error}=await c.from('marketplace_listings').select('photo_paths').eq('id',id).eq('status','published').maybeSingle()
 if(error)throw createError({statusCode:503,statusMessage:'Photo unavailable'})
 const path=data?.photo_paths?.[index]
 if(!path)throw createError({statusCode:404,statusMessage:'Photo not found'})
 const result=await c.storage.from('marketplace-property-photos').download(path)
 if(result.error||!result.data)throw createError({statusCode:404,statusMessage:'Photo not found'})
 const bytes=Buffer.from(await result.data.arrayBuffer())
 if(bytes.length<4||bytes.length>5242880||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)throw createError({statusCode:415,statusMessage:'Invalid image'})
 setHeader(event,'Content-Type','image/jpeg')
 setHeader(event,'X-Content-Type-Options','nosniff')
 setHeader(event,'Content-Security-Policy',"default-src 'none'; sandbox")
 setHeader(event,'Cache-Control','public, max-age=60')
 return send(event,bytes,'image/jpeg')
})
