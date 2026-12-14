export function useApartmentData() {
  return useAsyncData('apartments', (_app,{signal}) => $fetch('/api/apartments',{signal,timeout:7500,retry:0}), { default: () => [], timeout:8000 })
}

export function useApartment(id) {
  return useAsyncData(()=>'apartment-'+id, (_app,{signal}) => $fetch('/api/apartments/'+encodeURIComponent(String(id)),{signal,timeout:7500,retry:0}), { default: () => null, timeout:8000 })
}
