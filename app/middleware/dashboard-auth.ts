export default defineNuxtRouteMiddleware(async to=>{
  if(import.meta.server)return
  if(to.path.endsWith('/dashboard/login'))return
  const locale=to.path.startsWith('/fr/')?'fr':'en'
  const {enabled,getClient}=useMarketplaceClient()
  if(enabled){
    try{const {data:{user},error}=await getClient().auth.getUser();if(!error&&user?.app_metadata?.zonaville_role==='admin')return}catch{}
  }
  return navigateTo('/'+locale+'/dashboard/login',{replace:true})
})
