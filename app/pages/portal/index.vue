<template>
  <div class="min-h-screen bg-cream-50">

    <!-- HERO SEARCH -->
    <section class="relative pt-32 pb-24 bg-charcoal-900 overflow-hidden">
      <div class="absolute inset-0">
        <div class="absolute inset-0 bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-charcoal-900"></div>
        <div class="absolute -top-32 -right-32 w-[40rem] h-[40rem] bg-turquoise-500/10 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-20 -left-20 w-80 h-80 bg-turquoise-600/8 rounded-full blur-2xl"></div>
        <div class="absolute inset-0 opacity-[0.04]" style="background-image: linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px); background-size: 48px 48px;"></div>
      </div>
      <div class="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div class="inline-flex items-center gap-2 bg-turquoise-500/20 text-turquoise-300 text-[10px] font-black tracking-[0.3em] uppercase px-5 py-2.5 rounded-full mb-8 border border-turquoise-500/30">
          <span class="w-1.5 h-1.5 bg-turquoise-400 rounded-full animate-pulse"></span>
          {{ t('portal.badge') }}
        </div>
        <h1 class="font-serif text-4xl sm:text-5xl lg:text-6xl text-white font-bold mb-4 leading-tight">{{ t('portal.title') }}</h1>
        <p class="text-white/50 text-base sm:text-lg mb-12 max-w-lg mx-auto font-light">{{ t('portal.subtitle') }}</p>
        <!-- Search bar -->
        <div class="bg-white rounded-2xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2 max-w-3xl mx-auto">
          <div class="flex items-center gap-3 flex-1 px-4">
            <svg class="w-4 h-4 text-charcoal-400 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input v-model="searchQuery" type="text" :placeholder="t('portal.search_placeholder')" @keyup.enter="currentPage = 1"
              class="flex-1 py-3 text-charcoal-700 font-medium focus:outline-none text-sm placeholder-charcoal-300 bg-transparent" />
          </div>
          <div class="hidden sm:block w-px bg-cream-200 my-2"></div>
          <select v-model="selectedType" @change="currentPage = 1" class="px-4 py-3 text-charcoal-600 font-medium focus:outline-none bg-transparent text-sm">
            <option value="all">{{ t('portal.filters.types.all') }}</option>
            <option value="land">{{ t('portal.filters.types.land') }}</option>
            <option value="residential">{{ t('portal.filters.types.residential') }}</option>
          </select>
          <button @click="currentPage = 1" class="bg-turquoise-500 hover:bg-turquoise-600 text-white px-8 py-3 rounded-xl font-black text-xs tracking-widest uppercase transition-all duration-300 shadow-lg">
            {{ t('portal.search_btn') }}
          </button>
        </div>
        <!-- Stats -->
        <div class="flex items-center justify-center gap-10 mt-12">
          <div>
            <p class="text-white font-serif text-3xl font-bold">{{ allProperties.filter(p => p.type === 'land').length }}</p>
            <p class="text-white/40 text-[10px] uppercase tracking-widest font-bold mt-1">{{ t('portal.filters.types.land') }}</p>
          </div>
          <div class="w-px h-10 bg-white/10"></div>
          <div>
            <p class="text-white font-serif text-3xl font-bold">{{ allProperties.filter(p => p.type === 'residential').length }}</p>
            <p class="text-white/40 text-[10px] uppercase tracking-widest font-bold mt-1">{{ t('portal.filters.types.residential') }}</p>
          </div>
          <div class="w-px h-10 bg-white/10"></div>
          <div>
            <p class="text-white font-serif text-3xl font-bold">{{ allProperties.filter(p => p.status === 'available').length }}</p>
            <p class="text-white/40 text-[10px] uppercase tracking-widest font-bold mt-1">{{ t('portal.status.available') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ─── SPLIT CONTENT ─────────────────────────────────────────── -->
    <div class="lg:flex bg-cream-50">

      <!-- LEFT PANEL: filter + listings (scrolls normally) -->
      <div class="w-full lg:w-[44%] lg:flex-shrink-0 px-4 sm:px-6 lg:px-6 py-8 lg:py-10">

        <!-- Mobile top bar: count + map toggle button -->
        <div class="flex items-center justify-between mb-5 lg:hidden">
          <p class="text-charcoal-500 text-sm">
            <span class="font-bold text-charcoal-800">{{ filteredProperties.length }}</span> {{ t('portal.properties_found') }}
          </p>
          <button @click="mobileMapOpen = true"
            class="flex items-center gap-2 bg-charcoal-900 text-white px-4 py-2.5 rounded-xl text-xs font-black tracking-widest uppercase shadow-md">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
            </svg>
            Map
          </button>
        </div>

        <!-- Desktop count -->
        <div class="hidden lg:flex items-center justify-between mb-5">
          <p class="text-charcoal-500 text-sm">
            <span class="font-bold text-charcoal-800">{{ filteredProperties.length }}</span> {{ t('portal.properties_found') }}
          </p>
          <button v-if="activeFilterCount > 0" @click="resetFilters"
            class="text-[10px] text-turquoise-500 font-black tracking-widest uppercase hover:text-turquoise-600">
            {{ t('portal.filters.reset') }}
          </button>
        </div>

        <!-- Filter sidebar -->
        <aside class="mb-6">
          <div :class="['bg-white rounded-3xl p-6 shadow-sm border border-charcoal-100/50', mobileFiltersOpen ? 'block' : 'hidden', 'lg:block']">
            <div class="flex items-center justify-between mb-6">
              <h2 class="font-serif text-lg text-charcoal-800 font-bold">{{ t('portal.filters.title') }}</h2>
              <button v-if="activeFilterCount > 0" @click="resetFilters" class="text-[10px] text-turquoise-500 font-black tracking-widest uppercase">
                {{ t('portal.filters.reset') }}
              </button>
            </div>
            <!-- Type -->
            <div class="mb-5">
              <p class="text-[10px] font-black text-charcoal-400 uppercase tracking-widest mb-3">{{ t('portal.filters.type') }}</p>
              <div class="flex flex-wrap gap-2">
                <button v-for="opt in typeOptions" :key="opt.value" @click="selectedType = opt.value; currentPage = 1"
                  :class="['px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200', selectedType === opt.value ? 'bg-charcoal-900 text-white' : 'bg-cream-100 text-charcoal-600 hover:bg-cream-200']">
                  {{ opt.label }}
                </button>
              </div>
            </div>
            <!-- Price -->
            <div class="mb-5">
              <p class="text-[10px] font-black text-charcoal-400 uppercase tracking-widest mb-3">{{ t('portal.filters.price') }}</p>
              <div class="flex gap-2">
                <input v-model.number="minPrice" type="number" :placeholder="t('portal.filters.price_min')" @input="currentPage = 1"
                  class="flex-1 min-w-0 w-0 px-3 py-2.5 text-xs text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50" />
                <input v-model.number="maxPrice" type="number" :placeholder="t('portal.filters.price_max')" @input="currentPage = 1"
                  class="flex-1 min-w-0 w-0 px-3 py-2.5 text-xs text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50" />
              </div>
            </div>
            <!-- Area -->
            <div class="mb-5">
              <p class="text-[10px] font-black text-charcoal-400 uppercase tracking-widest mb-3">{{ t('portal.filters.area') }}</p>
              <div class="flex gap-2">
                <input v-model.number="minArea" type="number" :placeholder="t('portal.filters.area_min')" @input="currentPage = 1"
                  class="flex-1 min-w-0 w-0 px-3 py-2.5 text-xs text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50" />
                <input v-model.number="maxArea" type="number" :placeholder="t('portal.filters.area_max')" @input="currentPage = 1"
                  class="flex-1 min-w-0 w-0 px-3 py-2.5 text-xs text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50" />
              </div>
            </div>
            <!-- Bedrooms -->
            <div class="mb-5" :class="{ 'opacity-40 pointer-events-none': selectedType === 'land' }">
              <p class="text-[10px] font-black text-charcoal-400 uppercase tracking-widest mb-3">{{ t('portal.filters.bedrooms') }}</p>
              <div class="flex flex-wrap gap-2">
                <button v-for="opt in bedroomOptions" :key="String(opt.value)" @click="minBedrooms = opt.value; currentPage = 1"
                  :class="['px-3.5 py-2 rounded-xl text-xs font-bold transition-all', minBedrooms === opt.value ? 'bg-turquoise-500 text-white' : 'bg-cream-100 text-charcoal-600 hover:bg-cream-200']">
                  {{ opt.label }}
                </button>
              </div>
            </div>
            <!-- Bathrooms -->
            <div class="mb-2" :class="{ 'opacity-40 pointer-events-none': selectedType === 'land' }">
              <p class="text-[10px] font-black text-charcoal-400 uppercase tracking-widest mb-3">{{ t('portal.filters.bathrooms') }}</p>
              <div class="flex flex-wrap gap-2">
                <button v-for="opt in bathroomOptions" :key="String(opt.value)" @click="minBathrooms = opt.value; currentPage = 1"
                  :class="['px-3.5 py-2 rounded-xl text-xs font-bold transition-all', minBathrooms === opt.value ? 'bg-turquoise-500 text-white' : 'bg-cream-100 text-charcoal-600 hover:bg-cream-200']">
                  {{ opt.label }}
                </button>
              </div>
            </div>
          </div>
        </aside>

        <!-- No results -->
        <div v-if="filteredProperties.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
          <div class="w-14 h-14 rounded-2xl bg-cream-100 flex items-center justify-center mb-4">
            <svg class="w-7 h-7 text-charcoal-300" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <p class="font-serif text-xl text-charcoal-700 font-bold mb-2">{{ t('portal.no_results') }}</p>
          <p class="text-charcoal-400 text-sm mb-6">{{ t('portal.no_results_sub') }}</p>
          <button @click="resetFilters" class="bg-turquoise-500 text-white px-6 py-3 rounded-xl text-xs font-black tracking-widest uppercase">
            {{ t('portal.filters.reset') }}
          </button>
        </div>

        <!-- Property grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NuxtLink
            v-for="property in paginatedProperties"
            :key="property.id"
            :to="`/${locale}/portal/${property.id}`"
            @mouseenter="hoveredId = property.id"
            @mouseleave="hoveredId = null"
            :class="['group bg-white rounded-3xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 flex flex-col',
              hoveredId === property.id ? 'border-turquoise-400 ring-1 ring-turquoise-400/30' : 'border-charcoal-100/50']"
          >
            <div class="relative aspect-[4/3] overflow-hidden">
              <img :src="property.image" :alt="locale === 'fr' ? property.title_fr : property.title"
                class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div class="absolute top-3 left-3">
                <span :class="['text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-full', statusClass(property.status)]">
                  {{ t(`portal.status.${property.status}`) }}
                </span>
              </div>
              <div class="absolute bottom-3 left-3">
                <span :class="['text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-full', property.type === 'land' ? 'bg-forest-500/90 text-white' : 'bg-turquoise-500/90 text-white']">
                  {{ t(`portal.type.${property.type}`) }}
                </span>
              </div>
            </div>
            <div class="p-5 flex flex-col flex-1">
              <p class="font-serif text-xl font-bold text-turquoise-600 mb-1">{{ fmtPrice(property.price) }}</p>
              <h3 class="text-charcoal-800 font-semibold text-sm leading-snug mb-3 line-clamp-2 group-hover:text-turquoise-600 transition-colors duration-300">
                {{ locale === 'fr' ? property.title_fr : property.title }}
              </h3>
              <div class="flex flex-wrap items-center gap-3 text-charcoal-500 text-xs mb-3">
                <span class="flex items-center gap-1.5">
                  <svg class="w-3.5 h-3.5 text-charcoal-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
                  </svg>
                  {{ property.area.toLocaleString() }} {{ t('portal.sqm') }}
                </span>
                <template v-if="property.bedrooms !== null">
                  <span class="text-charcoal-200">·</span>
                  <span>{{ property.bedrooms }} {{ t('portal.beds') }}</span>
                  <span class="text-charcoal-200">·</span>
                  <span>{{ property.bathrooms }} {{ t('portal.baths') }}</span>
                </template>
              </div>
              <div class="flex items-center gap-1.5 text-charcoal-400 text-xs mt-auto">
                <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                <span class="truncate">{{ property.location }}</span>
              </div>
              <div class="mt-4 pt-4 border-t border-charcoal-100">
                <span class="text-[10px] font-black tracking-widest uppercase text-turquoise-500 flex items-center gap-2">
                  {{ t('portal.view_property') }}
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                  </svg>
                </span>
              </div>
            </div>
          </NuxtLink>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex items-center justify-center gap-3 mt-10">
          <button @click="currentPage = Math.max(1, currentPage - 1)" :disabled="currentPage === 1"
            class="px-5 py-3 rounded-xl text-xs font-black tracking-widest uppercase border border-charcoal-200 text-charcoal-600 hover:border-turquoise-400 hover:text-turquoise-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            ← {{ t('portal.prev') }}
          </button>
          <span class="text-charcoal-500 text-xs font-medium px-4">{{ t('portal.page_of', { n: currentPage, total: totalPages }) }}</span>
          <button @click="currentPage = Math.min(totalPages, currentPage + 1)" :disabled="currentPage === totalPages"
            class="px-5 py-3 rounded-xl text-xs font-black tracking-widest uppercase border border-charcoal-200 text-charcoal-600 hover:border-turquoise-400 hover:text-turquoise-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            {{ t('portal.next') }} →
          </button>
        </div>
      </div>

      <!-- RIGHT PANEL: sticky map (desktop only) -->
      <div class="hidden lg:block flex-1 relative">
        <div class="sticky top-0" style="height: calc(100vh - 0px);">
          <ClientOnly>
            <PortalMap
              :properties="filteredProperties"
              :active-id="hoveredId"
              @select="onMapSelect"
              @bounds-change="onBoundsChange"
            />
            <template #fallback>
              <div class="w-full h-full bg-cream-100 flex items-center justify-center">
                <div class="w-8 h-8 border-2 border-turquoise-500 border-t-transparent rounded-full animate-spin" />
              </div>
            </template>
          </ClientOnly>
        </div>
      </div>
    </div>

    <!-- CTA BAND -->
    <section class="bg-turquoise-500 py-20 relative overflow-hidden">
      <div class="absolute inset-0 opacity-10" style="background-image: linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px); background-size: 40px 40px;"></div>
      <div class="relative max-w-3xl mx-auto px-4 text-center">
        <h2 class="font-serif text-3xl sm:text-4xl text-white font-bold mb-4">{{ t('portal.cta.title') }}</h2>
        <p class="text-white/70 mb-8 max-w-md mx-auto">{{ t('portal.cta.subtitle') }}</p>
        <NuxtLink :to="`/${locale}/contact`"
          class="inline-flex items-center gap-3 bg-white text-turquoise-600 px-10 py-5 rounded-2xl font-black tracking-widest text-[11px] uppercase shadow-2xl transition-all duration-500 hover:scale-105">
          {{ t('portal.cta.btn') }}
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
          </svg>
        </NuxtLink>
      </div>
    </section>

    <!-- Mobile fullscreen map overlay -->
    <Teleport to="body">
      <Transition name="slide-up">
        <div v-if="mobileMapOpen" class="fixed inset-0 z-[60] lg:hidden flex flex-col bg-cream-50">
          <div class="flex items-center gap-3 px-4 py-3 bg-white border-b border-charcoal-100 flex-shrink-0 shadow-sm">
            <button @click="mobileMapOpen = false"
              class="w-9 h-9 rounded-full bg-cream-100 hover:bg-cream-200 flex items-center justify-center transition-colors flex-shrink-0">
              <svg class="w-4 h-4 text-charcoal-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
            <p class="font-semibold text-sm text-charcoal-800">
              <span class="text-turquoise-600 font-black">{{ filteredProperties.length }}</span> {{ t('portal.properties_found') }}
            </p>
          </div>
          <div class="flex-1 relative">
            <ClientOnly>
              <PortalMap :properties="filteredProperties" :active-id="hoveredId" @select="onMobileMapSelect" />
            </ClientOnly>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const { t, locale } = useI18n()
const { data: allPropertiesData } = await usePortalData()
const allProperties = computed(() => allPropertiesData.value || [])

const searchQuery = ref('')
const selectedType = ref('all')
const minPrice = ref(null)
const maxPrice = ref(null)
const minArea = ref(null)
const maxArea = ref(null)
const minBedrooms = ref(null)
const minBathrooms = ref(null)
const currentPage = ref(1)
const mobileFiltersOpen = ref(false)
const mobileMapOpen = ref(false)
const hoveredId = ref(null)

const ITEMS_PER_PAGE = 9

watch(selectedType, val => {
  if (val === 'land') { minBedrooms.value = null; minBathrooms.value = null }
})

const typeOptions = computed(() => [
  { value: 'all', label: t('portal.filters.types.all') },
  { value: 'land', label: t('portal.filters.types.land') },
  { value: 'residential', label: t('portal.filters.types.residential') }
])

const bedroomOptions = computed(() => [
  { value: null, label: t('portal.filters.any') },
  { value: 1, label: '1+' }, { value: 2, label: '2+' },
  { value: 3, label: '3+' }, { value: 4, label: '4+' }
])

const bathroomOptions = computed(() => [
  { value: null, label: t('portal.filters.any') },
  { value: 1, label: '1+' }, { value: 2, label: '2+' }, { value: 3, label: '3+' }
])

const filteredProperties = computed(() =>
  allProperties.value.filter(p => {
    const q = searchQuery.value.toLowerCase()
    if (q && !`${p.title} ${p.title_fr || ''} ${p.location}`.toLowerCase().includes(q)) return false
    if (selectedType.value !== 'all' && p.type !== selectedType.value) return false
    if (minPrice.value && p.price < minPrice.value) return false
    if (maxPrice.value && p.price > maxPrice.value) return false
    if (minArea.value && p.area < minArea.value) return false
    if (maxArea.value && p.area > maxArea.value) return false
    if (minBedrooms.value !== null && (p.bedrooms === null || p.bedrooms < minBedrooms.value)) return false
    if (minBathrooms.value !== null && (p.bathrooms === null || p.bathrooms < minBathrooms.value)) return false
    return true
  })
)

const totalPages = computed(() => Math.ceil(filteredProperties.value.length / ITEMS_PER_PAGE))
const paginatedProperties = computed(() => {
  const start = (currentPage.value - 1) * ITEMS_PER_PAGE
  return filteredProperties.value.slice(start, start + ITEMS_PER_PAGE)
})

const activeFilterCount = computed(() => {
  let n = 0
  if (selectedType.value !== 'all') n++
  if (minPrice.value) n++; if (maxPrice.value) n++
  if (minArea.value) n++; if (maxArea.value) n++
  if (minBedrooms.value !== null) n++; if (minBathrooms.value !== null) n++
  if (searchQuery.value) n++
  return n
})

function resetFilters() {
  searchQuery.value = ''; selectedType.value = 'all'
  minPrice.value = null; maxPrice.value = null
  minArea.value = null; maxArea.value = null
  minBedrooms.value = null; minBathrooms.value = null
  currentPage.value = 1
}

function onMapSelect(id) {
  hoveredId.value = id
  const idx = paginatedProperties.value.findIndex(p => p.id === id)
  if (idx === -1) {
    const globalIdx = filteredProperties.value.findIndex(p => p.id === id)
    if (globalIdx !== -1) currentPage.value = Math.floor(globalIdx / ITEMS_PER_PAGE) + 1
  }
}

function onMobileMapSelect(id) {
  hoveredId.value = id
}

function onBoundsChange() {
  // bounds info available if needed for future "search this area" feature
}

function fmtPrice(price) { return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA' }

function statusClass(status) {
  if (status === 'available') return 'bg-emerald-500 text-white'
  if (status === 'sold') return 'bg-red-500 text-white'
  return 'bg-amber-400 text-amber-900'
}

useHead({
  title: 'Properties for Sale | Zonaville — Land & Real Estate Yaoundé',
  meta: [
    { name: 'description', content: 'Browse land plots and residential properties for sale in Yaoundé, Cameroon. Nsimeyong, Bastos, Damas and more.' },
    { property: 'og:title', content: 'Properties for Sale | Zonaville — Yaoundé Real Estate' },
    { property: 'og:description', content: 'Land plots and residential properties for sale in Yaoundé.' },
    { property: 'og:url', content: 'https://zonaville.com/en/portal' }
  ]
})
</script>

<style scoped>
.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.slide-up-enter-active, .slide-up-leave-active { transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1); }
.slide-up-enter-from, .slide-up-leave-to { opacity: 0; transform: translateY(100%); }
</style>
