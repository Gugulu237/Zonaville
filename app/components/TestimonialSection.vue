<template>
  <section class="py-24 bg-charcoal-900 overflow-hidden relative">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center" v-reveal>
      <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl text-cream-50 font-bold mb-4">
        {{ t('sections.guestsTellUs') }}
      </h2>
      <div class="w-20 h-1 bg-turquoise-500 mx-auto rounded-full"></div>
    </div>

    <div class="relative group">
      <div class="flex animate-marquee hover:pause whitespace-nowrap">
        <div v-for="i in 2" :key="i" class="flex">
          <div
            v-for="(testimonial, idx) in testimonials"
            :key="idx"
            class="inline-block w-[350px] sm:w-[450px] mx-4"
          >
            <div class="h-full p-8 rounded-2xl bg-charcoal-800/40 backdrop-blur-md border border-charcoal-700/50 hover:border-turquoise-500/50 transition-all duration-500 group/card">
              <div class="mb-6 text-turquoise-500/30">
                <svg class="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V12C14.017 12.5523 13.5693 13 13.017 13H11.017V21H14.017ZM5.01698 21L5.01698 18C5.01698 16.8954 5.91242 16 7.01698 16H10.017C10.5693 16 11.017 15.5523 11.017 15V9C11.017 8.44772 10.5693 8 10.017 8H6.01698C5.4647 8 5.01698 8.44772 5.01698 9V12C5.01698 12.5523 4.56926 13 4.01698 13H2.01698V21H5.01698Z" />
                </svg>
              </div>
              <div class="flex gap-1 mb-4">
                <svg
                  v-for="star in 5"
                  :key="star"
                  class="w-5 h-5"
                  :class="getStarClass(star, testimonial.rating)"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <p class="text-cream-100 text-lg sm:text-xl leading-relaxed font-light italic whitespace-normal">
                "{{ testimonial.text }}"
              </p>
              <div class="mt-8 w-10 h-0.5 bg-turquoise-500/30 group-hover/card:w-20 transition-all duration-500"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="absolute inset-y-0 left-0 w-24 sm:w-48 bg-gradient-to-r from-charcoal-900 to-transparent pointer-events-none z-10"></div>
    <div class="absolute inset-y-0 right-0 w-24 sm:w-48 bg-gradient-to-l from-charcoal-900 to-transparent pointer-events-none z-10"></div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import enLocale from '../../i18n/locales/en.json'
import frLocale from '../../i18n/locales/fr.json'

const { t, locale } = useI18n()

const localeData = { en: enLocale, fr: frLocale }
const testimonials = computed(() => (localeData[locale.value] || localeData.en).testimonials_list)

function getStarClass(star, rating) {
  if (star <= Math.floor(rating)) return 'text-amber-400'
  if (star === Math.ceil(rating) && rating % 1 !== 0) return 'text-amber-400/50'
  return 'text-charcoal-700'
}
</script>

<style scoped>
.animate-marquee {
  display: flex;
  width: max-content;
  animation: marquee 60s linear infinite;
}
@keyframes marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}
.pause { animation-play-state: paused; }
</style>
