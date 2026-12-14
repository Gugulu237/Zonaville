import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const category = getQuery(event).category
  if (category !== undefined && (typeof category !== 'string' || !['','stays','buy','rent','land'].includes(category))) {
    throw createError({statusCode:400,statusMessage:'Invalid category'})
  }
  const url = String(config.public.supabaseUrl || '').trim()
  const key = String(config.public.supabaseAnonKey || '').trim()
  if (!url || !key) {
    console.warn('[Zonaville catalogue] Missing Supabase URL or public key. Check the project .env file.')
    throw createError({statusCode:503,statusMessage:'Catalogue database is not configured'})
  }
  // Bound the whole request, including SDK retries, so an unavailable database cannot hang SSR.
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(createError({statusCode:504,statusMessage:'Catalogue request timed out'}))
      controller.abort()
    }, 6000)
  })
  async function load() {
    const client = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})
    const signal = controller.signal
    const tasks: Promise<any[]>[] = []
    if (!category || category === 'stays') {
      tasks.push((async()=>{
        const { data,error } = await client.from('apartments')
          .select('id,name,name_fr,location,price_per_night,max_guests,bedroom_count,image,updated_at')
          .eq('published',true).order('sort_order').limit(200).abortSignal(signal)
        if(error) throw createError({statusCode:503,statusMessage:'Accommodation catalogue unavailable'})
        return (data||[]).map(a=>({source:'guesthouse',category:'stays',property_type:'furnished_apartment',id:a.id,title:a.name,title_fr:a.name_fr,location:a.location,price:a.price_per_night,max_guests:a.max_guests,bedrooms:a.bedroom_count,image:a.image,updated_at:a.updated_at}))
      })())
    }
    if (!category || category === 'buy' || category === 'land') {
      tasks.push((async()=>{
        let request = client.from('properties')
          .select('id,type,title,title_fr,price,area,bedrooms,bathrooms,location,image,updated_at')
          .eq('status','available').in('type',['residential','land']).order('sort_order').limit(200)
        if(category) request=request.eq('type',category==='land'?'land':'residential')
        const {data,error}=await request.abortSignal(signal)
        if(error) throw createError({statusCode:503,statusMessage:'Property catalogue unavailable'})
        return (data||[]).map(p=>({source:'legacy',category:p.type==='land'?'land':'buy',property_type:p.type,id:p.id,title:p.title,title_fr:p.title_fr,price:p.price,area:p.area,bedrooms:p.type==='land'?null:p.bedrooms,bathrooms:p.type==='land'?null:p.bathrooms,location:p.location,image:p.image,updated_at:p.updated_at}))
      })())
    }
    if (String(config.public.marketplaceEnabled)==='true') {
      tasks.push((async()=>{
        const media=String(config.public.marketplaceRealEstateEnabled)==='true'
        let request=client.from('marketplace_listings')
          .select('id,category,property_type,title,title_fr,city,neighborhood,region,price,area,bedrooms,max_guests,image,updated_at'+(media?',photo_paths,bathrooms,negotiable':''))
          .eq('status','published').order('updated_at',{ascending:false}).limit(200)
        if(category)request=request.eq('category',category)
        const {data,error}=await request.abortSignal(signal)
        if(error)throw createError({statusCode:503,statusMessage:'Marketplace catalogue unavailable'})
        return (data||[]).map((p:any)=>{const {photo_paths,...fields}=p;return {...fields,source:'marketplace',image:photo_paths?.length?'/api/marketplace/photo/'+p.id+'/0':p.image}})
      })())
    }
    return (await Promise.all(tasks)).flat()
  }
  try {
    return await Promise.race([load(),deadline])
  } catch (error:any) {
    // Never print keys, headers or database response bodies.
    console.warn('[Zonaville catalogue]',error?.statusCode||503,error?.statusMessage||'Database request failed')
    throw createError({statusCode:error?.statusCode||503,statusMessage:error?.statusMessage||'Catalogue unavailable'})
  } finally {
    if(timer)clearTimeout(timer)
    controller.abort()
  }
})
