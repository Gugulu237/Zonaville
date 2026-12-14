export function useDashboardSupabase(){
  // Share the authenticated browser client; the database enforces administrator policies.
  return useMarketplaceClient().getClient()
}
