import { createClient } from '@supabase/supabase-js'
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const client = createClient(String(config.public.supabaseUrl), String(config.public.supabaseAnonKey), {auth:{persistSession:false,autoRefreshToken:false}})
  const query = getQuery(event)
  const category = typeof query.category === 'string' ? query.category : ''
  if (category && !['stays','buy','rent','land'].includes(category)) throw createError({statusCode:400,statusMessage:'Invalid category'})
  // Explicit public columns: do not return precise coordinates, contact details or unpublished records.
  const rows: any[] = []
  if (!category || category === 'stays') {
    const { data, error } = await client.from('apartments').select('id,name,name_fr,location,price_per_night,max_guests,bedroom_count,image,updated_at').eq('published',true).order('sort_order').limit(200)
    if (error) throw createError({statusCode:503,statusMessage:'Accommodation catalogue unavailable'})
    rows.push(...(data || []).map(a=>({source:'guesthouse',category:'stays',property_type:'furnished_apartment',id:a.id,title:a.name,title_fr:a.name_fr,location:a.location,price:a.price_per_night,max_guests:a.max_guests,bedrooms:a.bedroom_count,image:a.image,updated_at:a.updated_at})))
  }
  if (!category || category === 'buy' || category === 'land') {
    let request = client.from('properties').select('id,type,title,title_fr,price,area,bedrooms,bathrooms,location,image,updated_at').eq('status','available').in('type',['residential','land']).order('sort_order').limit(200)
    if (category) request = request.eq('type',category === 'land' ? 'land' : 'residential')
    const {data,error} = await request
    if (error) throw createError({statusCode:503,statusMessage:'Property catalogue unavailable'})
    rows.push(...(data || []).map(p=>({source:'legacy',category:p.type==='land'?'land':'buy',property_type:p.type,id:p.id,title:p.title,title_fr:p.title_fr,price:p.price,area:p.area,bedrooms:p.type==='land'?null:p.bedrooms,bathrooms:p.type==='land'?null:p.bathrooms,location:p.location,image:p.image,updated_at:p.updated_at})))
  }
  if (String(config.public.marketplaceEnabled) === 'true') {
    const media = String(config.public.marketplaceRealEstateEnabled) === 'true'
    let request = client.from('marketplace_listings').select('id,category,property_type,title,title_fr,city,neighborhood,region,price,area,bedrooms,max_guests,image,updated_at' + (media ? ',photo_paths,bathrooms,negotiable' : '')).eq('status','published').order('updated_at',{ascending:false}).limit(200)
    if (category) request = request.eq('category',category)
    const { data,error } = await request
    if (error) throw createError({statusCode:503,statusMessage:'Marketplace catalogue unavailable'})
    rows.push(...(data || []).map((p:any)=>{const {photo_paths,...publicFields}=p;return {...publicFields,source:'marketplace',image:photo_paths?.length?'/api/marketplace/photo/'+p.id+'/0':p.image}}))
  }
  return rows
})
