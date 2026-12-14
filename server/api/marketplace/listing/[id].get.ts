import {createClient} from '@supabase/supabase-js'
export default defineEventHandler(async event=>{
 const config=useRuntimeConfig(event)
 const id=getRouterParam(event,'id')
 if(String(config.public.marketplaceEnabled)!=='true'||!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw createError({statusCode:404,statusMessage:'Listing not found'})
 const c=createClient(String(config.public.supabaseUrl),String(config.public.supabaseAnonKey),{auth:{persistSession:false,autoRefreshToken:false}})
 const extended=String(config.public.marketplaceRealEstateEnabled)==='true'
 const {data,error}=await c.from('marketplace_listings').select('id,category,property_type,title,title_fr,description,description_fr,city,neighborhood,region,price,area,bedrooms,max_guests,land_title,advance_months,image,updated_at'+(extended?',photo_paths,division,subdivision,landmark,bathrooms,furnished,negotiable,deposit,agency_fee,rental_terms,ownership_documents,plot_dimensions,road_access,electricity,water,topography,nearby_infrastructure':'')).eq('id',id).eq('status','published').maybeSingle()
 if(error)throw createError({statusCode:503,statusMessage:'Catalogue unavailable'})
 if(!data)throw createError({statusCode:404,statusMessage:'Listing not found'})
 const {photo_paths,...fields}=data as any
 const images=(photo_paths||[]).map((_:string,i:number)=>'/api/marketplace/photo/'+id+'/'+i)
 return {...fields,source:'marketplace',images:images.length?images:(fields.image?[fields.image]:[]),image:images[0]||fields.image}
})
