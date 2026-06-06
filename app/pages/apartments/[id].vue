<template>
  <div v-if="apt">
    <section class="relative h-[50vh] min-h-[300px] flex items-center justify-center overflow-hidden">
      <div class="absolute inset-0 bg-cover bg-center ken-burns-slide" :style="{ backgroundImage: `url('${apt.image}')` }"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/60"></div>
      <div class="relative z-10 text-center px-6">
        <h1 class="font-serif text-4xl sm:text-5xl text-white font-bold mb-3">{{ name }}</h1>
        <div class="flex items-center justify-center gap-2 text-cream-200">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{{ apt.location }}</span>
        </div>
      </div>
    </section>

    <section class="py-20 bg-cream-50 font-sans">
      <div class="max-w-4xl lg:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" v-reveal>
        <div class="flex flex-col gap-y-12 lg:grid lg:grid-cols-[1fr_380px] lg:gap-x-8 lg:gap-y-0">

          <!-- Left column -->
          <div class="contents lg:flex lg:flex-col lg:gap-y-6 lg:col-start-1 lg:row-start-1 lg:row-end-3">

            <!-- Gallery -->
            <div class="order-1">
              <div class="grid grid-cols-2 gap-3 rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div
                  v-for="(img, i) in apt.images"
                  :key="i"
                  :class="['overflow-hidden cursor-pointer group', i === 0 ? 'col-span-2 h-64 sm:h-96' : 'h-40 sm:h-56']"
                  @click="selectedImage = img"
                >
                  <img :src="img" :alt="`${name} photo ${i + 1}`" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                </div>
              </div>
            </div>

            <!-- Amenities -->
            <div class="order-3">
              <div class="bg-white rounded-[2rem] p-6 border border-[#0D9488]/10 shadow-sm overflow-hidden">
                <div class="flex items-center justify-between mb-5">
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-[#0D9488]/10 flex items-center justify-center shrink-0">
                      <svg class="w-4 h-4 text-[#0D9488]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <span class="text-[#064E4B] text-xs font-black tracking-[0.2em] uppercase">{{ t('interactive.amenities.title') }}</span>
                  </div>
                  <span class="text-[#0D9488] text-xs font-bold tabular-nums">{{ activeAmenity + 1 }} / {{ amenities.length }}</span>
                </div>

                <div class="relative h-16 mb-5 overflow-hidden">
                  <Transition name="amenity-spotlight">
                    <div :key="activeAmenity" class="absolute inset-0 flex items-center gap-4 bg-[#0D9488]/5 rounded-2xl px-5 border border-[#0D9488]/15">
                      <AmenityIcon :label="amenities[activeAmenity]" />
                      <span class="text-lg font-bold text-charcoal-800 truncate">{{ amenities[activeAmenity] }}</span>
                    </div>
                  </Transition>
                </div>

                <div class="flex flex-wrap gap-2">
                  <span
                    v-for="(amenity, ai) in amenities"
                    :key="ai"
                    class="text-xs px-3 py-1.5 rounded-full border transition-all duration-500 cursor-default"
                    :class="ai === activeAmenity ? 'bg-[#0D9488]/10 border-[#0D9488]/30 text-[#064E4B] font-bold' : 'bg-cream-50 border-cream-200 text-charcoal-400 font-medium'"
                  >{{ amenity }}</span>
                </div>
              </div>
            </div>

            <!-- Description -->
            <div class="order-4">
              <div class="space-y-6">
                <button
                  @click="descriptionExpanded = !descriptionExpanded"
                  class="group w-full flex items-center justify-between p-7 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-[1.5rem] shadow-xl shadow-[#0D9488]/20 transition-all duration-500 transform hover:scale-[1.01]"
                >
                  <div class="flex items-center gap-5">
                    <div class="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                      <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <span class="font-serif text-2xl sm:text-3xl font-bold tracking-wide">Description</span>
                  </div>
                  <div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center transition-transform duration-500" :class="{ 'rotate-180': descriptionExpanded }">
                    <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </button>

                <Transition
                  enter-active-class="transition-all duration-700 ease-out"
                  leave-active-class="transition-all duration-500 ease-in"
                  enter-from-class="max-h-0 opacity-0 -translate-y-6"
                  enter-to-class="max-h-[5000px] opacity-100 translate-y-0"
                  leave-from-class="max-h-[5000px] opacity-100 translate-y-0"
                  leave-to-class="max-h-0 opacity-0 -translate-y-6"
                >
                  <div v-if="descriptionExpanded" class="bg-white rounded-[2.5rem] p-10 border border-[#0D9488]/10 shadow-inner cursor-pointer overflow-hidden" @click="descriptionExpanded = false">
                    <div class="max-w-none space-y-10">
                      <div class="space-y-6 text-charcoal-600">
                        <p v-for="(para, pi) in description.split('\n\n')" :key="pi" class="leading-relaxed text-lg">{{ para }}</p>
                      </div>
                      <div class="w-20 h-1.5 bg-[#0D9488]/10 rounded-full mx-auto"></div>
                      <div class="bg-turquoise-50/30 rounded-3xl p-8 border border-[#0D9488]/10">
                        <h3 class="font-serif text-xl text-charcoal-800 font-bold mb-4 flex items-center gap-3">
                          <svg class="w-6 h-6 text-[#0D9488]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                          </svg>
                          {{ locale === 'fr' ? 'Accès des invités' : 'Guest Access' }}
                        </h3>
                        <p class="text-charcoal-600 leading-relaxed text-lg">{{ access }}</p>
                      </div>
                      <div class="text-center pt-4 opacity-30 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-3">
                        <svg class="w-4 h-4 rotate-180" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19.5 8.25l-7.5 7.5-7.5-7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        {{ locale === 'fr' ? 'Appuyez pour fermer' : 'Tap to collapse' }}
                        <svg class="w-4 h-4 rotate-180" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M19.5 8.25l-7.5 7.5-7.5-7.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                      </div>
                    </div>
                  </div>
                </Transition>
              </div>
            </div>

          </div>

          <!-- Right column -->
          <div class="contents lg:flex lg:flex-col lg:gap-y-6 lg:col-start-2 lg:row-start-1 lg:row-end-3 lg:self-start lg:content-start">

            <!-- Room Specs -->
            <div class="order-2">
              <div class="bg-white rounded-[2rem] p-8 border border-[#0D9488]/10 shadow-sm">
                <div class="flex items-center gap-3 mb-8">
                  <div class="w-10 h-10 rounded-xl bg-[#0D9488]/10 flex items-center justify-center">
                    <svg class="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <span class="text-[#064E4B] text-xs font-black tracking-[0.2em] uppercase">{{ t('specs.title') }}</span>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div v-for="(spec, si) in apt.specs" :key="si" class="bg-cream-50/50 rounded-2xl p-5 text-center border border-cream-100 transition-all duration-500 hover:shadow-md hover:scale-[1.02]">
                    <div class="text-3xl font-serif font-bold text-[#0D9488] mb-1">{{ spec.count }}</div>
                    <div class="text-charcoal-400 text-[10px] font-bold tracking-widest uppercase">{{ locale === 'fr' ? spec.label_fr : spec.label }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Price & Booking Card -->
            <div class="order-5">
              <div class="bg-white rounded-[2.5rem] shadow-2xl p-10 border-2 border-turquoise-100 transform transition-all duration-500 hover:shadow-turquoise-500/20 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-64 h-64 bg-turquoise-500/5 rounded-full -mr-32 -mt-32"></div>
                <div class="relative z-10">
                  <div class="flex flex-col sm:flex-row lg:flex-col items-center justify-between gap-8 mb-10 pb-10 border-b border-cream-100">
                    <div class="text-center sm:text-left lg:text-center w-full">
                      <span class="block text-charcoal-400 text-xs font-black uppercase tracking-[0.3em] mb-3">{{ locale === 'fr' ? 'TARIF À PARTIR DE' : 'STARTING RATE FROM' }}</span>
                      <div class="flex items-baseline gap-2 justify-center sm:justify-start lg:justify-center">
                        <span class="font-serif text-6xl font-black text-[#0D9488] leading-none">{{ apt.price_per_night.toLocaleString() }}</span>
                        <div class="flex flex-col">
                          <span class="text-[#0D9488] font-bold text-xl">FCFA</span>
                          <span class="text-charcoal-400 text-sm font-bold">/ {{ locale === 'fr' ? 'nuit' : 'night' }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="flex flex-wrap items-center justify-center gap-4">
                      <div class="flex flex-col items-center gap-1 bg-cream-50/80 px-6 py-4 rounded-2xl min-w-[120px]">
                        <svg class="w-6 h-6 text-charcoal-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span class="text-charcoal-800 font-black text-lg">{{ locale === 'fr' ? apt.guests_label_fr : apt.guests_label }}</span>
                      </div>
                      <div class="flex flex-col items-center gap-1 bg-cream-50/80 px-6 py-4 rounded-2xl min-w-[120px]">
                        <svg class="w-6 h-6 text-charcoal-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span class="text-charcoal-800 font-black text-lg">{{ locale === 'fr' ? apt.bedrooms_label_fr : apt.bedrooms_label }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 gap-6">
                    <button
                      @click="showBooking = true"
                      class="group relative overflow-hidden bg-[#0D9488] text-white py-6 rounded-[1.5rem] text-xl font-black tracking-widest uppercase transition-all duration-500 hover:bg-[#0F766E] hover:shadow-2xl hover:shadow-[#0D9488]/40 flex items-center justify-center gap-3"
                    >
                      <span class="relative z-10">{{ locale === 'fr' ? 'Réserver Directement' : 'Reserve Direct' }}</span>
                      <div class="absolute inset-0 bg-white/20 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                    </button>
                    <a
                      v-if="apt.airbnb_link"
                      :href="apt.airbnb_link"
                      target="_blank"
                      rel="noopener"
                      class="block w-full text-center bg-[#FF5A5F] text-white py-6 rounded-[1.5rem] text-xl font-black tracking-widest uppercase hover:bg-[#E31C5F] transition-all duration-300 shadow-2xl shadow-[#FF5A5F]/30 transform hover:scale-[1.03] flex items-center justify-center gap-3"
                    >
                      <span>Book on Airbnb</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>

    <BookingModal :is-open="showBooking" :preselected-apartment="route.params.id" @close="showBooking = false" />

    <Teleport to="body">
      <Transition name="fade">
        <div v-if="selectedImage" class="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" @click="selectedImage = null">
          <img :src="selectedImage" class="max-w-full max-h-[85vh] rounded-lg shadow-2xl" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const { t, locale } = useI18n()
const route = useRoute()

const showBooking = ref(false)
const selectedImage = ref(null)
const activeAmenity = ref(0)
const descriptionExpanded = ref(false)
let amenityTimer = null

const { data: apt } = await useApartment(route.params.id)

const name = computed(() => apt.value ? (locale.value === 'fr' ? apt.value.name_fr : apt.value.name) : '')
const description = computed(() => apt.value ? (locale.value === 'fr' ? apt.value.description_fr : apt.value.description) : '')
const access = computed(() => apt.value ? (locale.value === 'fr' ? apt.value.access_fr : apt.value.access) : '')
const amenities = computed(() => apt.value ? (locale.value === 'fr' ? apt.value.amenities_fr : apt.value.amenities) : [])

useHead(computed(() => ({
  title: `${name.value} | Zonaville — Furnished Apartments Yaoundé`,
  meta: apt.value ? [
    { name: 'description', content: `${name.value} in Nsimeyong, Yaoundé. From ${apt.value.price_per_night.toLocaleString()} FCFA/night. Book directly or on Airbnb.` },
    { property: 'og:title', content: `${name.value} | Zonaville` },
    { property: 'og:description', content: `${name.value} in Nsimeyong, Yaoundé. From ${apt.value.price_per_night.toLocaleString()} FCFA/night. Book directly or on Airbnb.` },
    { property: 'og:image', content: `https://zonaville.com${apt.value.image}` },
    { property: 'og:url', content: `https://zonaville.com/en/apartments/${route.params.id}` },
    { name: 'twitter:title', content: `${name.value} | Zonaville` },
    { name: 'twitter:description', content: `${name.value} in Nsimeyong, Yaoundé. From ${apt.value.price_per_night.toLocaleString()} FCFA/night. Book directly or on Airbnb.` },
    { name: 'twitter:image', content: `https://zonaville.com${apt.value.image}` }
  ] : []
})))

onMounted(() => {
  amenityTimer = setInterval(() => {
    const total = amenities.value.length
    if (total > 1) activeAmenity.value = (activeAmenity.value + 1) % total
  }, 2500)
})

onUnmounted(() => { clearInterval(amenityTimer) })
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.amenity-spotlight-enter-active { transition: opacity 0.4s ease, transform 0.4s ease; }
.amenity-spotlight-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; position: absolute; width: 100%; }
.amenity-spotlight-enter-from { opacity: 0; transform: translateY(12px); }
.amenity-spotlight-leave-to { opacity: 0; transform: translateY(-12px); }
</style>
