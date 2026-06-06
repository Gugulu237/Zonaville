export function usePortalData() {
  return useAsyncData('portal-properties', () => $fetch('/api/properties'), {
    default: () => []
  })
}
