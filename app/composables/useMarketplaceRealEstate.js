export function useMarketplaceRealEstate(){
 const config=useRuntimeConfig()
 const {enabled,getClient}=useMarketplaceClient()
 return {enabled:enabled&&String(config.public.marketplaceRealEstateEnabled)==='true',getClient}
}
