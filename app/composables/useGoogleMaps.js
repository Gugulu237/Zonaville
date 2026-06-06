let _promise = null

export function useGoogleMaps() {
  const config = useRuntimeConfig()

  function load() {
    if (typeof window === 'undefined') return Promise.resolve(null)
    if (window.google?.maps) return Promise.resolve(window.google.maps)
    if (_promise) return _promise

    _promise = new Promise((resolve, reject) => {
      window.__gmCb = () => resolve(window.google.maps)
      const s = document.createElement('script')
      s.src = `https://maps.googleapis.com/maps/api/js?key=${config.public.googleMapsKey}&libraries=places&callback=__gmCb&loading=async`
      s.onerror = () => { _promise = null; reject(new Error('Google Maps failed to load')) }
      document.head.appendChild(s)
    })
    return _promise
  }

  return { load }
}
