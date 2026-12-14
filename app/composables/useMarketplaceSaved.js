export function useMarketplaceSaved() {
  const saved = useState('marketplace-saved', () => [])
  const ready = useState('marketplace-saved-ready', () => false)
  onMounted(() => {
    if (ready.value) return
    try {
      const raw = JSON.parse(localStorage.getItem('zonaville-marketplace-saved-v1') || '[]')
      if (Array.isArray(raw)) saved.value = raw.filter(x => typeof x === 'string').slice(0,200)
    } catch {}
    ready.value = true
  })
  const key = item => item.source + ':' + item.id
  function isSaved(item) { return saved.value.includes(key(item)) }
  function toggle(item) {
    saved.value = isSaved(item) ? saved.value.filter(x => x !== key(item)) : [...saved.value, key(item)].slice(0,200)
    try { localStorage.setItem('zonaville-marketplace-saved-v1', JSON.stringify(saved.value)) } catch {}
  }
  return { saved, ready, isSaved, toggle }
}
