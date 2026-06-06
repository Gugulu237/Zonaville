export function useApartmentData() {
  return useAsyncData('apartments', () => $fetch('/api/apartments'), { default: () => [] })
}

export function useApartment(id) {
  return useAsyncData(`apartment-${id}`, () => $fetch(`/api/apartments/${id}`), { default: () => null })
}
