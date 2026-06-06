<template>
  <div class="space-y-4">
    <!-- Map -->
    <div class="relative rounded-3xl overflow-hidden shadow-sm border border-charcoal-100/50" style="height:340px;">
      <Transition name="fade">
        <div v-if="loading" class="absolute inset-0 bg-cream-50 flex items-center justify-center z-10">
          <div class="w-8 h-8 border-[3px] border-turquoise-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </Transition>

      <div ref="mapEl" class="w-full h-full" />

      <!-- Street View toggle -->
      <button
        v-if="!loading && hasSV"
        @click="toggleStreetView"
        :class="['absolute bottom-4 right-4 z-10 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-md text-[10px] font-black tracking-[.15em] uppercase border border-black/[.06] flex items-center gap-2 transition-colors',
          svOpen ? 'text-turquoise-600' : 'text-charcoal-600 hover:text-turquoise-600']"
      >
        <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
        </svg>
        {{ svOpen ? 'Exit Street View' : 'Street View' }}
      </button>

      <!-- Open in Google Maps -->
      <a
        v-if="!loading"
        :href="`https://www.google.com/maps/search/?api=1&query=${property.lat},${property.lng}`"
        target="_blank" rel="noopener"
        class="absolute bottom-4 left-4 z-10 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-md text-[10px] font-black tracking-[.15em] uppercase text-charcoal-600 hover:text-turquoise-600 transition-colors border border-black/[.06] flex items-center gap-2"
      >
        <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
        </svg>
        Open in Maps
      </a>
    </div>

    <!-- Nearby places -->
    <Transition name="slide-up">
      <div v-if="nearbyPlaces.length > 0" class="bg-white rounded-3xl p-6 border border-charcoal-100/50 shadow-sm">
        <h3 class="font-serif text-lg text-charcoal-800 font-bold mb-4 flex items-center gap-2">
          <svg class="w-5 h-5 text-turquoise-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
          What's Nearby
        </h3>
        <div class="grid grid-cols-2 gap-3">
          <div
            v-for="place in nearbyPlaces" :key="place.name"
            class="flex items-start gap-3 p-3 bg-cream-50/60 rounded-2xl border border-cream-200/50 hover:border-turquoise-200 transition-colors"
          >
            <span class="text-xl flex-shrink-0 leading-none mt-0.5">{{ place.emoji }}</span>
            <div class="min-w-0">
              <p class="text-charcoal-700 text-xs font-bold leading-tight truncate">{{ place.name }}</p>
              <p class="text-turquoise-600 text-[10px] font-bold mt-0.5">{{ place.dist }}</p>
              <p class="text-charcoal-400 text-[10px] capitalize">{{ place.category }}</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  property: { type: Object, required: true }
})

const { load } = useGoogleMaps()
const mapEl = ref(null)
const loading = ref(true)
const hasSV = ref(false)
const svOpen = ref(false)
const nearbyPlaces = ref([])

let map = null
let svPanorama = null

// ─── Custom map style ─────────────────────────────────────────────
const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#f0ebe0' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f0ebe0' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#3d3a37' }] },
  { featureType: 'administrative.neighborhood', elementType: 'labels.text.fill', stylers: [{ color: '#7a7570' }] },
  { featureType: 'poi', stylers: [{ visibility: 'simplified' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#d4e8c2' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#ede5d8' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ddd0bc' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#b8d4e8' }] }
]

// ─── Haversine distance ───────────────────────────────────────────
function distKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function fmtDist(km) {
  return km < 1 ? Math.round(km * 1000) + 'm away' : km.toFixed(1) + 'km away'
}

// ─── Places search ────────────────────────────────────────────────
const PLACE_SEARCHES = [
  { types: ['hospital'], emoji: '🏥', category: 'Hospital' },
  { types: ['school'], emoji: '🎓', category: 'School' },
  { types: ['supermarket', 'grocery_or_supermarket'], emoji: '🛒', category: 'Supermarket' },
  { types: ['bank'], emoji: '🏦', category: 'Bank' },
  { types: ['restaurant'], emoji: '🍽', category: 'Restaurant' },
  { types: ['gas_station'], emoji: '⛽', category: 'Fuel' }
]

async function loadNearby(gmaps, lat, lng) {
  const service = new gmaps.places.PlacesService(map)
  const center = new gmaps.LatLng(lat, lng)
  const results = []

  await Promise.allSettled(PLACE_SEARCHES.map(search =>
    new Promise(resolve => {
      service.nearbySearch(
        { location: center, radius: 2500, type: search.types[0] },
        (places, status) => {
          if (status === gmaps.places.PlacesServiceStatus.OK && places?.length) {
            const nearest = places
              .map(pl => ({
                name: pl.name,
                lat: pl.geometry.location.lat(),
                lng: pl.geometry.location.lng()
              }))
              .sort((a, b) => distKm(lat, lng, a.lat, a.lng) - distKm(lat, lng, b.lat, b.lng))[0]

            results.push({
              name: nearest.name,
              emoji: search.emoji,
              category: search.category,
              dist: fmtDist(distKm(lat, lng, nearest.lat, nearest.lng)),
              km: distKm(lat, lng, nearest.lat, nearest.lng)
            })
          }
          resolve()
        }
      )
    })
  ))

  nearbyPlaces.value = results.sort((a, b) => a.km - b.km).slice(0, 6)
}

// ─── Street View ──────────────────────────────────────────────────
function toggleStreetView() {
  if (!svPanorama) return
  svOpen.value = !svOpen.value
  map.setStreetView(svOpen.value ? svPanorama : null)
}

// ─── Property pin SVG ─────────────────────────────────────────────
function propertyPinIcon(type) {
  const bg = type === 'land' ? '#15803d' : '#0D9488'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="56" viewBox="0 0 44 56"><defs><filter id="sh"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="rgba(0,0,0,0.25)"/></filter></defs><ellipse cx="22" cy="52" rx="8" ry="3" fill="rgba(0,0,0,0.12)"/><path d="M22 2C13.716 2 7 8.716 7 17c0 12.75 15 35 15 35s15-22.25 15-35C37 8.716 30.284 2 22 2z" fill="${bg}" filter="url(#sh)" stroke="white" stroke-width="1.5"/><circle cx="22" cy="17" r="6" fill="white" opacity="0.9"/></svg>`
  return {
    url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg),
    scaledSize: new google.maps.Size(44, 56),
    anchor: new google.maps.Point(22, 52)
  }
}

// ─── Lifecycle ───────────────────────────────────────────────────
onMounted(async () => {
  const gmaps = await load()
  if (!gmaps || !mapEl.value || !props.property.lat) return

  const lat = parseFloat(props.property.lat)
  const lng = parseFloat(props.property.lng)
  const center = { lat, lng }

  map = new gmaps.Map(mapEl.value, {
    center,
    zoom: 15,
    styles: MAP_STYLE,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControlOptions: { position: gmaps.ControlPosition.RIGHT_CENTER }
  })

  // Property marker
  new gmaps.Marker({
    position: center,
    map,
    icon: propertyPinIcon(props.property.type),
    zIndex: 100,
    optimized: false
  })

  // Street View availability check
  const svService = new gmaps.StreetViewService()
  svService.getPanorama({ location: center, radius: 100 }, (data, status) => {
    if (status === gmaps.StreetViewStatus.OK) {
      hasSV.value = true
      svPanorama = new gmaps.StreetViewPanorama(mapEl.value, {
        position: center,
        pov: { heading: 165, pitch: 0 },
        visible: false,
        enableCloseButton: false
      })
    }
  })

  // Nearby places
  await loadNearby(gmaps, lat, lng)
  loading.value = false
})

onUnmounted(() => {
  map = null
  svPanorama = null
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-up-enter-active { transition: all 0.5s ease; }
.slide-up-enter-from { opacity: 0; transform: translateY(16px); }
</style>
