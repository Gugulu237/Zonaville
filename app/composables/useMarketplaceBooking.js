export function useMarketplaceBooking(){
  const config=useRuntimeConfig()
  const {enabled,getClient}=useMarketplaceClient()
  return {enabled:enabled&&String(config.public.marketplaceBookingsEnabled)==='true',getClient}
}
