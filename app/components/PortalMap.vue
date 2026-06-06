<template>
  <div class="relative w-full h-full bg-cream-100">
    <!-- Loading -->
    <Transition name="fade">
      <div v-if="loading" class="absolute inset-0 flex flex-col items-center justify-center z-20 bg-cream-50">
        <div class="w-10 h-10 border-[3px] border-turquoise-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p class="text-charcoal-400 text-sm font-medium">Loading map…</p>
      </div>
    </Transition>

    <!-- Map canvas -->
    <div ref="mapEl" class="w-full h-full" />

    <!-- Top-right controls -->
    <div class="absolute top-4 right-4 z-10 flex flex-col gap-2 pointer-events-none">
      <!-- Map type toggle -->
      <div class="bg-white rounded-2xl shadow-lg border border-black/[0.06] overflow-hidden pointer-events-auto">
        <button
          v-for="mt in MAP_TYPES" :key="mt.id"
          @click="setMapType(mt.id)"
          :class="['flex items-center gap-2 w-full px-4 py-2.5 text-[10px] font-black tracking-[0.15em] uppercase transition-colors whitespace-nowrap',
            mapType === mt.id ? 'bg-charcoal-900 text-white' : 'text-charcoal-500 hover:bg-cream-50']"
        >
          <component :is="mt.icon" class="w-3.5 h-3.5 flex-shrink-0" />
          {{ mt.label }}
        </button>
      </div>
      <!-- Fit all -->
      <button @click="fitAll" title="Show all properties"
        class="pointer-events-auto bg-white rounded-2xl p-3 shadow-lg border border-black/[0.06] hover:bg-cream-50 transition-colors group">
        <svg class="w-4 h-4 text-charcoal-600 group-hover:text-turquoise-600 transition-colors" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
        </svg>
      </button>
    </div>

    <!-- Bottom count badge -->
    <Transition name="badge">
      <div v-if="!loading" class="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div class="bg-charcoal-900/85 backdrop-blur-sm text-white text-[11px] font-bold px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
          {{ visibleCount }} {{ visibleCount === 1 ? 'property' : 'properties' }} in view
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, computed, h } from 'vue'

const props = defineProps({
  properties: { type: Array, default: () => [] },
  activeId: { type: String, default: null }
})
const emit = defineEmits(['select', 'bounds-change'])

const { locale } = useI18n()
const { load } = useGoogleMaps()
const mapEl = ref(null)
const loading = ref(true)
const mapType = ref('roadmap')
const visibleIds = ref(new Set())
const visibleCount = computed(() => visibleIds.value.size)

let map = null
let infoWin = null
const markers = new Map()

// ─── Map type icons ──────────────────────────────────────────────
const MAP_TYPES = [
  {
    id: 'roadmap', label: 'Map',
    icon: { render: () => h('svg', { class: 'w-3.5 h-3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7' })
    ]) }
  },
  {
    id: 'satellite', label: 'Satellite',
    icon: { render: () => h('svg', { class: 'w-3.5 h-3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
      h('circle', { cx: '12', cy: '12', r: '3' }),
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M20.188 10.934l-1.688 1.688M18.5 14.622l1.688 1.688M10.934 20.188l1.688-1.688M14.622 18.5l1.688 1.688M3.812 13.066l1.688-1.688M5.5 9.378L3.812 7.69M13.066 3.812L11.378 5.5M9.378 5.5L7.69 3.812' })
    ]) }
  },
  {
    id: 'terrain', label: 'Terrain',
    icon: { render: () => h('svg', { class: 'w-3.5 h-3.5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24' }, [
      h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M3 21l6-6 4 4 8-8' })
    ]) }
  }
]

// ─── Custom map style (warm cream / Zonaville brand) ──────────────
const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f0ebe0' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f0ebe0' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#3d3a37' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#3d3a37' }] },
  { featureType: 'administrative.neighborhood', elementType: 'labels.text.fill', stylers: [{ color: '#7a7570' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#d4e8c2' }] },
  { featureType: 'poi.park', elementType: 'labels', stylers: [{ visibility: 'simplified' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#e8e0d0' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#ede5d8' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ddd0bc' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#666058' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#b8d4e8' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#6a9bb8' }] }
]

// ─── Price tag SVG marker ─────────────────────────────────────────
function formatPrice(n) {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(n % 1_000_000_000 === 0 ? 0 : 1) + 'B'
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1) + 'M'
  return Math.round(n / 1_000) + 'K'
}

function pinSVG(price, type, active) {
  const bg = active ? '#0F766E' : type === 'land' ? '#15803d' : '#0D9488'
  const border = active ? '#0a524a' : type === 'land' ? '#14532d' : '#0a6460'
  const label = formatPrice(price) + ' FCFA'
  const cw = 8.2
  const w = Math.max(84, Math.ceil(label.length * cw) + 32)
  const rh = 30; const th = 8; const h = rh + th

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="${active ? 4 : 2.5}" flood-color="${active ? 'rgba(15,118,110,0.45)' : 'rgba(0,0,0,0.18)'}" /></filter></defs><rect x="1" y="1" width="${w-2}" height="${rh-2}" rx="${(rh-2)/2}" fill="${bg}" stroke="${border}" stroke-width="${active ? 2 : 1}" filter="url(#sh)"/><polygon points="${w/2-6},${rh} ${w/2+6},${rh} ${w/2},${h}" fill="${bg}"/><text x="${w/2}" y="${rh/2+4.5}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="${active ? 12 : 11}" font-weight="800" fill="white" letter-spacing="0.15">${label}</text></svg>`)}`
}

function markerIcon(price, type, active = false) {
  const label = formatPrice(price) + ' FCFA'
  const w = Math.max(84, Math.ceil(label.length * 8.2) + 32)
  return {
    url: pinSVG(price, type, active),
    scaledSize: new google.maps.Size(w, 38),
    anchor: new google.maps.Point(w / 2, 38)
  }
}

// ─── InfoWindow card HTML ─────────────────────────────────────────
function infoCard(p) {
  const isFr = locale.value === 'fr'
  const title = isFr ? (p.title_fr || p.title) : p.title
  const price = new Intl.NumberFormat('fr-FR').format(p.price) + ' FCFA'
  const link = `/${locale.value}/portal/${p.id}`
  const statusBg = p.status === 'available' ? '#10b981' : p.status === 'sold' ? '#ef4444' : '#f59e0b'
  const typeBg = p.type === 'land' ? '#15803d' : '#0D9488'
  return `<div style="font-family:Inter,sans-serif;width:248px;border-radius:16px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,0.15);">
    <div style="position:relative;height:136px;overflow:hidden;background:#e8e0d0;">
      <img src="${p.image}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" />
      <div style="position:absolute;top:8px;left:8px;display:flex;gap:6px;">
        <span style="background:${statusBg};color:#fff;font-size:9px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:3px 9px;border-radius:20px;">${p.status}</span>
        <span style="background:${typeBg};color:#fff;font-size:9px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;padding:3px 9px;border-radius:20px;">${p.type}</span>
      </div>
    </div>
    <div style="padding:14px 14px 12px;background:#fff;">
      <p style="color:#0D9488;font-size:20px;font-weight:800;margin:0 0 4px;font-family:'Playfair Display',Georgia,serif;line-height:1.2;">${price}</p>
      <p style="color:#2d2a28;font-size:13px;font-weight:600;margin:0 0 8px;line-height:1.4;max-height:36px;overflow:hidden;">${title}</p>
      <div style="display:flex;align-items:center;gap:12px;font-size:11px;color:#7a7570;margin-bottom:10px;">
        <span>⬛ ${p.area?.toLocaleString()} m²</span>
        ${p.bedrooms ? `<span style="color:#d0c8be;">·</span><span>🛏 ${p.bedrooms} bd</span>` : ''}
        ${p.bathrooms ? `<span style="color:#d0c8be;">·</span><span>🚿 ${p.bathrooms} ba</span>` : ''}
      </div>
      <p style="color:#a09890;font-size:11px;margin:0 0 12px;display:flex;align-items:center;gap:4px;">📍 ${p.location}</p>
      <a href="${link}" style="display:block;text-align:center;background:#0D9488;color:#fff;padding:10px 16px;border-radius:12px;font-size:10px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;text-decoration:none;transition:background .2s;">View Property →</a>
    </div>
  </div>`
}

// ─── Marker management ────────────────────────────────────────────
function addMarkers(gmaps) {
  markers.forEach(m => m.setMap(null))
  markers.clear()
  infoWin?.close()

  props.properties.forEach(p => {
    if (!p.lat || !p.lng) return
    const isActive = p.id === props.activeId
    const marker = new gmaps.Marker({
      position: { lat: parseFloat(p.lat), lng: parseFloat(p.lng) },
      map,
      icon: markerIcon(p.price, p.type, isActive),
      zIndex: isActive ? 200 : 10,
      optimized: false
    })
    marker.addListener('click', () => {
      infoWin?.close()
      infoWin = new gmaps.InfoWindow({
        content: infoCard(p),
        pixelOffset: new gmaps.Size(0, -4),
        maxWidth: 260
      })
      infoWin.open({ map, anchor: marker })
      emit('select', p.id)
    })
    markers.set(p.id, marker)
  })
}

function fitAll() {
  if (!map || props.properties.length === 0) return
  const bounds = new google.maps.LatLngBounds()
  let count = 0
  props.properties.forEach(p => {
    if (p.lat && p.lng) { bounds.extend({ lat: parseFloat(p.lat), lng: parseFloat(p.lng) }); count++ }
  })
  if (count === 1) { map.setCenter(bounds.getCenter()); map.setZoom(15) }
  else if (count > 1) map.fitBounds(bounds, 60)
}

function setMapType(id) {
  mapType.value = id
  map?.setMapTypeId(id)
}

function updateBounds() {
  if (!map) return
  const bounds = map.getBounds()
  if (!bounds) return
  const ids = new Set()
  props.properties.forEach(p => {
    if (p.lat && p.lng && bounds.contains({ lat: parseFloat(p.lat), lng: parseFloat(p.lng) }))
      ids.add(p.id)
  })
  visibleIds.value = ids
  emit('bounds-change', [...ids])
}

// ─── Lifecycle ───────────────────────────────────────────────────
onMounted(async () => {
  const gmaps = await load()
  if (!gmaps || !mapEl.value) return

  map = new gmaps.Map(mapEl.value, {
    center: { lat: 3.8634, lng: 11.5154 },
    zoom: 12,
    styles: MAP_STYLE,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControl: true,
    zoomControlOptions: { position: gmaps.ControlPosition.RIGHT_CENTER },
    clickableIcons: false
  })

  addMarkers(gmaps)
  fitAll()
  map.addListener('idle', updateBounds)
  loading.value = false
})

watch(() => props.properties, () => {
  if (!map) return
  addMarkers(window.google.maps)
  fitAll()
}, { deep: false })

watch(() => props.activeId, (newId, oldId) => {
  if (!map) return
  const gmaps = window.google.maps
  if (oldId && markers.has(oldId)) {
    const p = props.properties.find(x => x.id === oldId)
    if (p) { markers.get(oldId).setIcon(markerIcon(p.price, p.type, false)); markers.get(oldId).setZIndex(10) }
  }
  if (newId && markers.has(newId)) {
    const p = props.properties.find(x => x.id === newId)
    if (p) {
      markers.get(newId).setIcon(markerIcon(p.price, p.type, true))
      markers.get(newId).setZIndex(200)
      map.panTo({ lat: parseFloat(p.lat), lng: parseFloat(p.lng) })
    }
  }
})

onUnmounted(() => {
  markers.forEach(m => m.setMap(null))
  markers.clear()
  infoWin?.close()
})
</script>

<style>
/* Remove default InfoWindow chrome */
.gm-style-iw-c { padding: 0 !important; border-radius: 16px !important; box-shadow: none !important; }
.gm-style-iw-d { overflow: hidden !important; }
.gm-style-iw-t::after { display: none !important; }
.gm-ui-hover-effect { top: 4px !important; right: 4px !important; opacity: .6 !important; }
</style>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.4s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.badge-enter-active, .badge-leave-active { transition: all 0.35s; }
.badge-enter-from, .badge-leave-to { opacity: 0; transform: translateX(-50%) translateY(10px); }
</style>
