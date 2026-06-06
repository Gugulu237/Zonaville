<template>
  <section class="relative h-screen min-h-[600px] overflow-hidden flex items-center justify-center bg-black">
    <div class="absolute inset-0">
      <div
        v-for="(img, index) in heroImages"
        :key="index"
        :class="[
          'absolute inset-0 bg-cover bg-center ken-burns-slide',
          currentSlide === index
            ? 'transition-opacity duration-[2000ms] opacity-100 z-[2]'
            : prevSlide === index
              ? 'opacity-100 z-[1]'
              : 'opacity-0 z-[0]'
        ]"
        :style="{ backgroundImage: `url(${img})` }"
      ></div>
    </div>

    <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-turquoise-500 to-transparent"></div>

    <div class="relative z-10 text-center max-w-4xl mx-auto px-6">
      <img src="/zonalogo.png" alt="Zonaville" class="h-32 sm:h-40 w-auto mx-auto mb-8 drop-shadow-lg" />

      <h1 class="sr-only">{{ t('h1') }}</h1>

      <h2
        :key="`title-${locale}`"
        class="font-serif italic text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-bold leading-tight mb-6 drop-shadow-lg flex flex-wrap justify-center"
      >
        <span
          v-for="(word, wIdx) in animatedTitleGroups"
          :key="`word-${wIdx}`"
          class="inline-flex mr-[0.3em] last:mr-0"
        >
          <span
            v-for="c in word.chars"
            :key="`char-${c.idx}`"
            class="char-anim"
            :style="{ animationDelay: `${c.idx * 0.05}s` }"
          >{{ c.char }}</span>
        </span>
      </h2>

      <p class="text-cream-200 text-lg sm:text-xl font-light mb-10 tracking-wide">
        {{ t('hero.subtitle') }}
      </p>

      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <NuxtLink
          :to="`/${locale}/apartments`"
          class="btn-glow inline-flex items-center justify-center gap-2 bg-[#0D9488] text-white px-10 py-5 rounded-full text-sm font-black tracking-widest uppercase hover:bg-teal-700 transition-all duration-500 shadow-2xl shadow-teal-900/20"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {{ t('nav.apartments') }}
        </NuxtLink>
        <NuxtLink
          :to="`/${locale}/contact`"
          class="inline-flex items-center justify-center gap-2 border-2 border-cream-100/40 text-cream-100 px-8 py-4 rounded-full text-sm font-semibold tracking-wider uppercase hover:bg-white/10 hover:border-white/60 transition-all duration-300"
        >
          {{ t('nav.contact') }}
        </NuxtLink>
      </div>
    </div>

    <div class="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-float">
      <span class="text-cream-200/60 text-xs tracking-widest uppercase">Scroll</span>
      <div class="w-6 h-10 border-2 border-cream-200/40 rounded-full flex items-start justify-center pt-2">
        <div class="w-1.5 h-3 bg-cream-200/60 rounded-full animate-bounce"></div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'

const { t, locale } = useI18n()

const animatedTitleGroups = computed(() => {
  let globalIndex = 0
  return t('hero.title').split(' ').map(word => {
    const chars = Array.from(word).map(char => {
      const idx = globalIndex++
      return { char, idx }
    })
    globalIndex++
    return { text: word, chars }
  })
})

const heroImages = ['/hero1.jpg', '/hero2.avif', '/hero3.avif', '/hero4.jpg']
const currentSlide = ref(0)
const prevSlide = ref(-1)
let slideInterval, prevTimeout

onMounted(() => {
  slideInterval = setInterval(() => {
    prevSlide.value = currentSlide.value
    currentSlide.value = (currentSlide.value + 1) % heroImages.length
    clearTimeout(prevTimeout)
    prevTimeout = setTimeout(() => { prevSlide.value = -1 }, 2200)
  }, 6000)
})

onUnmounted(() => {
  clearInterval(slideInterval)
  clearTimeout(prevTimeout)
})
</script>
