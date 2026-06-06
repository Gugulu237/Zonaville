<template>
  <!-- Not found -->
  <div v-if="!property" class="min-h-screen bg-cream-50 flex flex-col items-center justify-center text-center px-4 pt-24">
    <div class="w-16 h-16 rounded-2xl bg-cream-100 flex items-center justify-center mb-4">
      <svg class="w-8 h-8 text-charcoal-300" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
    </div>
    <h1 class="font-serif text-2xl text-charcoal-700 font-bold mb-2">{{ t('portal.detail.not_found') }}</h1>
    <NuxtLink :to="`/${locale}/portal`" class="text-turquoise-500 text-sm font-bold mt-4 hover:underline">← {{ t('portal.detail.not_found_sub') }}</NuxtLink>
  </div>

  <!-- Detail view -->
  <div v-else class="min-h-screen bg-cream-50 pt-24">

    <!-- BREADCRUMB -->
    <div class="bg-white border-b border-charcoal-100/50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-xs text-charcoal-400 font-medium">
        <NuxtLink :to="`/${locale}/`" class="hover:text-turquoise-500 transition-colors">{{ t('nav.home') }}</NuxtLink>
        <span>›</span>
        <NuxtLink :to="`/${locale}/portal`" class="hover:text-turquoise-500 transition-colors">{{ t('portal.detail.back_label') }}</NuxtLink>
        <span>›</span>
        <span class="text-charcoal-600 truncate max-w-[20ch]">{{ title }}</span>
      </div>
    </div>

    <!-- MAIN CONTENT -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">

      <!-- Property header -->
      <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
        <div>
          <div class="flex items-center flex-wrap gap-2 mb-3">
            <span :class="['text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-full', statusClass(property.status)]">
              {{ t(`portal.status.${property.status}`) }}
            </span>
            <span v-if="property.featured" class="bg-amber-400 text-amber-900 text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-full">
              {{ t('portal.featured') }}
            </span>
            <span :class="['text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-full', property.type === 'land' ? 'bg-forest-500/90 text-white' : 'bg-turquoise-500/90 text-white']">
              {{ t(`portal.type.${property.type}`) }}
            </span>
          </div>
          <h1 class="font-serif text-3xl sm:text-4xl text-charcoal-900 font-bold leading-tight mb-2">{{ title }}</h1>
          <div class="flex items-center gap-1.5 text-charcoal-400 text-sm">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            {{ property.location }}
          </div>
        </div>
        <div class="sm:text-right">
          <p class="text-[10px] font-black text-charcoal-400 uppercase tracking-widest mb-1">{{ t('portal.detail.asking_price') }}</p>
          <p class="font-serif text-3xl sm:text-4xl text-turquoise-600 font-bold">{{ fmtPrice(property.price) }}</p>
        </div>
      </div>

      <!-- Two-column layout -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <!-- LEFT: Gallery + Details -->
        <div class="lg:col-span-2 space-y-8">

          <!-- IMAGE GALLERY -->
          <div>
            <div class="relative aspect-video rounded-3xl overflow-hidden shadow-lg bg-charcoal-100 cursor-zoom-in" @click="selectedImage = activeImage">
              <img :src="activeImage" :alt="title" class="absolute inset-0 w-full h-full object-cover" />
              <!-- Nav arrows if multiple images -->
              <template v-if="property.images.length > 1">
                <button
                  @click="prevImage"
                  class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
                >
                  <svg class="w-4 h-4 text-charcoal-700" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
                  </svg>
                </button>
                <button
                  @click="nextImage"
                  class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-white transition-colors"
                >
                  <svg class="w-4 h-4 text-charcoal-700" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </template>
              <!-- Counter -->
              <div class="absolute bottom-4 right-4 bg-black/50 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-full">
                {{ activeImageIndex + 1 }} / {{ property.images.length }}
              </div>
            </div>
            <!-- Thumbnails -->
            <div v-if="property.images.length > 1" class="flex gap-3 mt-3 overflow-x-auto pb-1">
              <button
                v-for="(img, i) in property.images"
                :key="i"
                @click="activeImageIndex = i"
                :class="['flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all', i === activeImageIndex ? 'border-turquoise-500 shadow-md' : 'border-transparent opacity-60 hover:opacity-100']"
              >
                <img :src="img" :alt="`${title} ${i + 1}`" class="w-full h-full object-cover" />
              </button>
            </div>
          </div>

          <!-- KEY SPECS -->
          <div class="bg-white rounded-3xl p-6 border border-charcoal-100/50 shadow-sm">
            <h2 class="font-serif text-xl text-charcoal-800 font-bold mb-5">{{ t('portal.detail.overview') }}</h2>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div class="text-center p-4 bg-cream-50 rounded-2xl">
                <svg class="w-5 h-5 text-turquoise-500 mx-auto mb-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
                </svg>
                <p class="text-charcoal-800 font-bold text-sm">{{ property.area.toLocaleString() }}</p>
                <p class="text-charcoal-400 text-[10px] uppercase tracking-widest font-bold mt-0.5">{{ t('portal.sqm') }}</p>
              </div>
              <div class="text-center p-4 bg-cream-50 rounded-2xl">
                <svg class="w-5 h-5 text-turquoise-500 mx-auto mb-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"/>
                </svg>
                <p class="text-charcoal-800 font-bold text-sm capitalize">{{ t(`portal.type.${property.type}`) }}</p>
                <p class="text-charcoal-400 text-[10px] uppercase tracking-widest font-bold mt-0.5">{{ t('portal.detail.type') }}</p>
              </div>
              <div v-if="property.bedrooms !== null" class="text-center p-4 bg-cream-50 rounded-2xl">
                <svg class="w-5 h-5 text-turquoise-500 mx-auto mb-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                </svg>
                <p class="text-charcoal-800 font-bold text-sm">{{ property.bedrooms }}</p>
                <p class="text-charcoal-400 text-[10px] uppercase tracking-widest font-bold mt-0.5">{{ t('portal.detail.bedrooms') }}</p>
              </div>
              <div v-if="property.bathrooms !== null" class="text-center p-4 bg-cream-50 rounded-2xl">
                <svg class="w-5 h-5 text-turquoise-500 mx-auto mb-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z"/>
                </svg>
                <p class="text-charcoal-800 font-bold text-sm">{{ property.bathrooms }}</p>
                <p class="text-charcoal-400 text-[10px] uppercase tracking-widest font-bold mt-0.5">{{ t('portal.detail.bathrooms') }}</p>
              </div>
            </div>
          </div>

          <!-- DESCRIPTION -->
          <div class="bg-white rounded-3xl p-6 border border-charcoal-100/50 shadow-sm">
            <h2 class="font-serif text-xl text-charcoal-800 font-bold mb-4">{{ t('portal.detail.description') }}</h2>
            <p class="text-charcoal-600 leading-relaxed font-light">{{ description }}</p>
          </div>

          <!-- FEATURES -->
          <div class="bg-white rounded-3xl p-6 border border-charcoal-100/50 shadow-sm">
            <h2 class="font-serif text-xl text-charcoal-800 font-bold mb-5">{{ t('portal.detail.features') }}</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div v-for="feature in features" :key="feature" class="flex items-center gap-3">
                <div class="w-5 h-5 rounded-full bg-turquoise-100 flex items-center justify-center flex-shrink-0">
                  <svg class="w-3 h-3 text-turquoise-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <span class="text-charcoal-600 text-sm">{{ feature }}</span>
              </div>
            </div>
          </div>

          <!-- LOCATION MAP -->
          <div class="bg-white rounded-3xl overflow-hidden border border-charcoal-100/50 shadow-sm p-6">
            <h2 class="font-serif text-xl text-charcoal-800 font-bold mb-1">{{ t('portal.detail.location') }}</h2>
            <p class="text-charcoal-400 text-xs mb-5">{{ property.location }}</p>
            <ClientOnly>
              <PropertyMap :property="property" />
              <template #fallback>
                <div class="h-64 bg-cream-100 rounded-2xl flex items-center justify-center">
                  <div class="w-8 h-8 border-2 border-turquoise-500 border-t-transparent rounded-full animate-spin" />
                </div>
              </template>
            </ClientOnly>
          </div>

        </div>

        <!-- RIGHT: Inquiry Card (sticky) -->
        <div class="lg:col-span-1">
          <div class="sticky top-24 bg-white rounded-3xl p-6 border border-charcoal-100/50 shadow-lg">
            <h2 class="font-serif text-xl text-charcoal-800 font-bold mb-1">{{ t('portal.detail.inquire') }}</h2>
            <p class="text-charcoal-400 text-xs mb-5">{{ t('portal.detail.inquire_sub') }}</p>

            <div v-if="!formSent" class="space-y-3">
              <input
                v-model="form.name"
                type="text"
                :placeholder="t('portal.detail.name')"
                class="w-full px-4 py-3 text-sm text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50 transition-colors"
              />
              <input
                v-model="form.email"
                type="email"
                :placeholder="t('portal.detail.email')"
                class="w-full px-4 py-3 text-sm text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50 transition-colors"
              />
              <input
                v-model="form.phone"
                type="tel"
                :placeholder="t('portal.detail.phone')"
                class="w-full px-4 py-3 text-sm text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50 transition-colors"
              />
              <textarea
                v-model="form.message"
                :placeholder="t('portal.detail.message')"
                rows="4"
                class="w-full px-4 py-3 text-sm text-charcoal-700 border border-charcoal-200 rounded-xl focus:outline-none focus:border-turquoise-400 bg-cream-50 resize-none transition-colors"
              ></textarea>
              <button
                @click="sendInquiry"
                class="w-full bg-turquoise-500 hover:bg-turquoise-600 text-white py-4 rounded-xl font-black text-xs tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-turquoise-500/30"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {{ t('portal.detail.send') }}
              </button>
            </div>

            <!-- Success state -->
            <div v-else class="text-center py-8">
              <div class="w-12 h-12 rounded-full bg-turquoise-100 flex items-center justify-center mx-auto mb-3">
                <svg class="w-6 h-6 text-turquoise-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
              </div>
              <p class="font-serif text-lg text-charcoal-800 font-bold mb-1">{{ t('portal.detail.sent_title') }}</p>
              <p class="text-charcoal-400 text-xs">{{ t('portal.detail.sent_sub') }}</p>
            </div>

            <!-- Property summary chip -->
            <div class="mt-5 pt-5 border-t border-charcoal-100">
              <div class="flex items-center gap-3">
                <img :src="property.image" :alt="title" class="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                <div class="min-w-0">
                  <p class="text-charcoal-700 text-xs font-bold truncate">{{ title }}</p>
                  <p class="text-turquoise-600 text-xs font-bold">{{ fmtPrice(property.price) }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- RELATED PROPERTIES -->
      <div v-if="relatedProperties.length > 0" class="mt-16 pt-12 border-t border-charcoal-100">
        <h2 class="font-serif text-2xl text-charcoal-800 font-bold mb-8">{{ t('portal.detail.related') }}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <NuxtLink
            v-for="rel in relatedProperties"
            :key="rel.id"
            :to="`/${locale}/portal/${rel.id}`"
            class="group bg-white rounded-3xl overflow-hidden border border-charcoal-100/50 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
          >
            <div class="relative aspect-[4/3] overflow-hidden">
              <img :src="rel.image" :alt="locale === 'fr' ? rel.title_fr : rel.title" class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div class="absolute top-3 left-3">
                <span :class="['text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-full', statusClass(rel.status)]">
                  {{ t(`portal.status.${rel.status}`) }}
                </span>
              </div>
            </div>
            <div class="p-5">
              <p class="font-serif text-xl font-bold text-turquoise-600 mb-1">{{ fmtPrice(rel.price) }}</p>
              <h3 class="text-charcoal-800 font-semibold text-sm leading-snug mb-2 line-clamp-2 group-hover:text-turquoise-600 transition-colors">
                {{ locale === 'fr' ? rel.title_fr : rel.title }}
              </h3>
              <div class="flex items-center gap-1.5 text-charcoal-400 text-xs">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                {{ rel.location }}
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>

    </div>
  </div>

  <!-- Lightbox -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="selectedImage"
        class="fixed inset-0 z-[70] bg-black/95 backdrop-blur-sm flex items-center justify-center"
        @click.self="selectedImage = null"
      >
        <!-- Close -->
        <button
          @click="selectedImage = null"
          class="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors z-10"
        >
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <!-- Prev -->
        <button
          v-if="property && property.images.length > 1"
          @click.stop="lightboxPrev"
          class="absolute left-4 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
        >
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>

        <img :src="selectedImage" :alt="title" class="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl" />

        <!-- Next -->
        <button
          v-if="property && property.images.length > 1"
          @click.stop="lightboxNext"
          class="absolute right-4 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
        >
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </button>

        <!-- Counter -->
        <div v-if="property && property.images.length > 1" class="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs font-bold px-4 py-2 rounded-full">
          {{ property.images.indexOf(selectedImage) + 1 }} / {{ property.images.length }}
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const { t, locale } = useI18n()
const route = useRoute()

const { data: allProperties } = await usePortalData()
const property = computed(() => (allProperties.value || []).find(p => p.id === route.params.id))

const title = computed(() => property.value ? (locale.value === 'fr' ? property.value.title_fr : property.value.title) : '')
const description = computed(() => property.value ? (locale.value === 'fr' ? property.value.description_fr : property.value.description) : '')
const features = computed(() => property.value ? (locale.value === 'fr' ? property.value.features_fr : property.value.features) : [])

const activeImageIndex = ref(0)
const activeImage = computed(() => property.value?.images[activeImageIndex.value] ?? '')
const selectedImage = ref(null)

function prevImage() {
  if (!property.value) return
  activeImageIndex.value = (activeImageIndex.value - 1 + property.value.images.length) % property.value.images.length
}
function nextImage() {
  if (!property.value) return
  activeImageIndex.value = (activeImageIndex.value + 1) % property.value.images.length
}

function lightboxPrev() {
  if (!property.value) return
  const idx = property.value.images.indexOf(selectedImage.value)
  const prev = (idx - 1 + property.value.images.length) % property.value.images.length
  selectedImage.value = property.value.images[prev]
}
function lightboxNext() {
  if (!property.value) return
  const idx = property.value.images.indexOf(selectedImage.value)
  const next = (idx + 1) % property.value.images.length
  selectedImage.value = property.value.images[next]
}

function onKeydown(e: KeyboardEvent) {
  if (!selectedImage.value) return
  if (e.key === 'Escape') selectedImage.value = null
  if (e.key === 'ArrowLeft') lightboxPrev()
  if (e.key === 'ArrowRight') lightboxNext()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

const relatedProperties = computed(() => {
  if (!property.value) return []
  return (allProperties.value || [])
    .filter(p => p.id !== property.value.id && (p.type === property.value.type || p.status === 'available'))
    .slice(0, 3)
})

const form = ref({ name: '', email: '', phone: '', message: '' })
const formSent = ref(false)

function sendInquiry() {
  if (!property.value) return
  const msg = encodeURIComponent(
    `Hi Zonaville,\n\nI'm interested in: ${title.value}\nPrice: ${fmtPrice(property.value.price)}\nLocation: ${property.value.location}\n\nName: ${form.value.name}\nEmail: ${form.value.email}\nPhone: ${form.value.phone}\n\n${form.value.message}`
  )
  window.open(`https://wa.me/237000000000?text=${msg}`, '_blank')
  formSent.value = true
}

function fmtPrice(price) {
  return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
}

function statusClass(status) {
  if (status === 'available') return 'bg-emerald-500 text-white'
  if (status === 'sold') return 'bg-red-500 text-white'
  return 'bg-amber-400 text-amber-900'
}

useHead(computed(() => ({
  title: property.value ? `${title.value} | Zonaville Properties` : 'Property | Zonaville',
  meta: [
    { name: 'description', content: property.value ? description.value.slice(0, 160) : 'Property for sale in Yaoundé, Cameroon.' },
    { property: 'og:title', content: property.value ? `${title.value} | Zonaville` : 'Property | Zonaville' },
    { property: 'og:description', content: property.value ? description.value.slice(0, 160) : '' },
    { property: 'og:image', content: property.value ? `https://zonaville.com${property.value.image}` : 'https://zonaville.com/IMG_0894-scaled.jpg' },
    { property: 'og:url', content: property.value ? `https://zonaville.com/en/portal/${property.value.id}` : 'https://zonaville.com/en/portal' }
  ]
})))
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
