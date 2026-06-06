<template>
  <section class="py-20 sm:py-28 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16" v-reveal>
        <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl text-charcoal-800 font-bold mb-4">
          {{ t('sections.photoGallery') }}
        </h2>
        <div class="w-20 h-1 bg-turquoise-500 mx-auto rounded-full"></div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4" v-reveal>
        <div
          v-for="(img, index) in galleryImages"
          :key="index"
          :class="[
            'relative overflow-hidden rounded-card cursor-pointer group',
            index === 0 ? 'col-span-2 row-span-2' : '',
            index === 5 ? 'col-span-2' : ''
          ]"
          @click="openLightbox(index)"
        >
          <img
            :src="img.url"
            :alt="img.alt"
            class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            :class="index === 0 ? 'h-full min-h-[300px] sm:min-h-[400px]' : 'h-48 sm:h-56'"
            loading="lazy"
          />
          <div class="absolute inset-0 bg-turquoise-800/0 group-hover:bg-turquoise-800/30 transition-colors duration-500 flex items-center justify-center">
            <svg class="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:scale-100 scale-50" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="lightboxOpen"
          class="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          @click.self="closeLightbox"
        >
          <button class="absolute top-6 right-6 text-white/70 hover:text-white transition-colors" @click="closeLightbox">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <button class="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors" @click="prevImage">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <img :src="galleryImages[lightboxIndex]?.url" :alt="galleryImages[lightboxIndex]?.alt" class="max-w-full max-h-[85vh] rounded-lg shadow-2xl" />
          <button class="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors" @click="nextImage">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const { t } = useI18n()

const galleryImages = [
  { url: '/appartement-meuble-yaounde-1.png', alt: 'Appartement meublé salon - appartement meuble a yaounde' },
  { url: '/appartement-meuble-2-chambres-a-loeur-a-yaonde.png', alt: 'Chambre confortable - location meuble yaounde' },
  { url: '/IMG_0873-1-scaled.jpg', alt: 'Appartement moderne - appartements meublés yaounde' },
  { url: '/IMG_0957-scaled.jpg', alt: 'Cuisine équipée - meuble yaounde' },
  { url: '/IMG_0896-scaled.jpg', alt: 'Salle de bain moderne - appartement centre yaounde' },
  { url: '/7.avif', alt: 'Vue extérieure - apartments for rent in yaounde' },
  { url: '/8.avif', alt: 'Balcon terrasse - location appartement yaounde' },
  { url: '/6.avif', alt: 'Détail intérieur - appartement meublé' }
]

const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

function openLightbox(index) {
  lightboxIndex.value = index
  lightboxOpen.value = true
  if (import.meta.client) document.body.style.overflow = 'hidden'
}

function closeLightbox() {
  lightboxOpen.value = false
  if (import.meta.client) document.body.style.overflow = ''
}

function nextImage() {
  lightboxIndex.value = (lightboxIndex.value + 1) % galleryImages.length
}

function prevImage() {
  lightboxIndex.value = (lightboxIndex.value - 1 + galleryImages.length) % galleryImages.length
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
