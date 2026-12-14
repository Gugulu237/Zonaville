// A local server readiness check that never queries the database or returns credentials.
export default defineEventHandler(event=>{
  setHeader(event,'Cache-Control','no-store')
  const config=useRuntimeConfig(event)
  return {
    status:'ok',
    app:'zonaville',
    catalogueConfigured:!!(String(config.public.supabaseUrl||'').trim()&&String(config.public.supabaseAnonKey||'').trim())
  }
})
