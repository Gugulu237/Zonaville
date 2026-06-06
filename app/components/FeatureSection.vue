<template>
  <section class="py-20 sm:py-28 bg-cream-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16" v-reveal>
        <span class="text-turquoise-500 text-sm font-semibold tracking-widest uppercase mb-3 block">{{ t('sections.whatWeBring') }}</span>
        <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl text-charcoal-800 font-bold">{{ t('sections.minimalist') }}</h2>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 reveal-stagger" v-reveal>
        <div
          v-for="(feature, index) in features"
          :key="index"
          class="group text-center p-8 rounded-card bg-white border border-cream-200 hover:border-turquoise-400/30 hover:shadow-lg transition-all duration-500"
        >
          <div class="w-16 h-16 mx-auto mb-6 rounded-full bg-cream-100 flex items-center justify-center group-hover:bg-turquoise-500 transition-colors duration-500">
            <component :is="feature.icon" class="w-7 h-7 text-turquoise-500 group-hover:text-cream-50 transition-colors duration-500" />
          </div>
          <h3 class="font-serif text-lg font-semibold text-charcoal-800 mb-3">{{ feature.title }}</h3>
          <p class="text-charcoal-400 text-sm leading-relaxed">{{ feature.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, h } from 'vue'

const { t } = useI18n()

const CalendarIcon = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24', class: 'w-7 h-7' }, [h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' })]) }
const MoonIcon = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24', class: 'w-7 h-7' }, [h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z' })]) }
const MountainIcon = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24', class: 'w-7 h-7' }, [h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M4 20l6-10 3 5 4-8 3 13H4z' })]) }
const WifiIcon = { render: () => h('svg', { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', viewBox: '0 0 24 24', class: 'w-7 h-7' }, [h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.858 15.355-5.858 21.213 0' })]) }

const features = computed(() => [
  { icon: CalendarIcon, title: t('features.reservation.title'), desc: t('features.reservation.desc') },
  { icon: MoonIcon, title: t('features.comfort.title'), desc: t('features.comfort.desc') },
  { icon: MountainIcon, title: t('features.scenery.title'), desc: t('features.scenery.desc') },
  { icon: WifiIcon, title: t('features.service.title'), desc: t('features.service.desc') }
])
</script>
