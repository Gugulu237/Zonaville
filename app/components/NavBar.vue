<template>
  <header
    :class="[
      'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
      scrolled ? 'bg-cream-50/95 backdrop-blur-md shadow-lg' : 'bg-transparent'
    ]"
  >
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-20">
        <div></div>

        <!-- Desktop Nav -->
        <div class="hidden lg:flex items-center gap-8">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.name"
            :to="link.to"
            class="nav-link text-sm font-medium tracking-wider uppercase transition-colors duration-300"
            :class="scrolled ? 'text-charcoal-600 hover:text-turquoise-500' : 'text-cream-100 hover:text-white'"
          >
            {{ link.label }}
          </NuxtLink>

          <button
            @click="store.toggleBot()"
            class="flex items-center gap-2 bg-[#0D9488] text-white px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-500 hover:bg-[#0F766E] shadow-[0_0_15px_rgba(13,148,136,0.4)] animate-concierge-glow"
          >
            <div class="w-2 h-2 rounded-full bg-white animate-pulse"></div>
            Concierge
          </button>

          <LanguageToggle :scrolled="scrolled" />
        </div>

        <!-- Mobile Hamburger -->
        <button
          class="lg:hidden relative w-10 h-10 flex items-center justify-center"
          @click="store.toggleMobileMenu()"
        >
          <div class="flex flex-col gap-1.5 w-6">
            <span :class="['block h-0.5 rounded-full transition-all duration-300 origin-center bg-turquoise-600', store.isMobileMenuOpen ? 'rotate-45 translate-y-[0.5rem]' : '']"></span>
            <span :class="['block h-0.5 rounded-full transition-all duration-300 bg-turquoise-600', store.isMobileMenuOpen ? 'opacity-0 scale-0' : '']"></span>
            <span :class="['block h-0.5 rounded-full transition-all duration-300 origin-center bg-turquoise-600', store.isMobileMenuOpen ? '-rotate-45 -translate-y-[0.5rem]' : '']"></span>
          </div>
        </button>
      </div>
    </nav>
  </header>

  <!-- Mobile Menu -->
  <transition name="mobile-menu">
    <div
      v-if="store.isMobileMenuOpen"
      class="fixed inset-0 lg:hidden bg-cream-50/95 backdrop-blur-2xl z-[100] h-[100dvh] w-full overflow-hidden"
    >
      <button
        @click="store.closeMobileMenu()"
        class="absolute top-6 right-6 w-12 h-12 flex items-center justify-center text-charcoal-800 hover:text-turquoise-600 transition-colors z-[110]"
      >
        <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div class="flex flex-col items-center justify-center h-full px-6 gap-8">
        <div class="flex flex-col items-center gap-6 w-full">
          <NuxtLink
            v-for="(link, index) in navLinks"
            :key="link.name"
            :to="link.to"
            class="mobile-nav-link text-4xl font-serif font-black text-charcoal-900 tracking-tight transition-all duration-500"
            :style="{ transitionDelay: `${index * 70 + 200}ms` }"
            active-class="text-turquoise-600"
            @click="store.closeMobileMenu()"
          >
            {{ link.label }}
          </NuxtLink>
        </div>

        <div class="flex flex-col items-center gap-10 mt-12 transition-all duration-700 delay-[600ms]">
          <div class="w-16 h-0.5 bg-turquoise-500/30 rounded-full"></div>
          <button
            @click="() => { store.closeMobileMenu(); store.openBot(); }"
            class="flex items-center gap-4 bg-[#0D9488] text-white px-12 py-5 rounded-full text-sm font-black tracking-widest uppercase transition-all duration-500 shadow-[0_15px_40px_rgba(13,148,136,0.3)] hover:scale-105"
          >
            <span class="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span>
            {{ t('nav.concierge') }}
          </button>
          <LanguageToggle :scrolled="true" @switched="store.closeMobileMenu()" />
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const { t, locale } = useI18n()
const store = useAppStore()
const scrolled = ref(false)

function handleScroll() { scrolled.value = window.scrollY > 40 }

watch(() => store.isMobileMenuOpen, (isOpen) => {
  if (import.meta.client) {
    document.body.style.overflow = isOpen ? 'hidden' : ''
  }
})

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
})
onUnmounted(() => window.removeEventListener('scroll', handleScroll))

const navLinks = computed(() => [
  { name: 'home', to: `/${locale.value}/`, label: t('nav.home') },
  { name: 'about', to: `/${locale.value}/about`, label: t('nav.about') },
  { name: 'apartments', to: `/${locale.value}/apartments`, label: t('nav.apartments') },
  { name: 'portal', to: `/${locale.value}/portal`, label: t('nav.portal') },
  { name: 'blog', to: `/${locale.value}/blog`, label: t('nav.blog') },
  { name: 'contact', to: `/${locale.value}/contact`, label: t('nav.contact') }
])
</script>

<style scoped>
.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: opacity 0.5s ease, transform 0.6s cubic-bezier(0.85, 0, 0.15, 1);
}
.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
  transform: translateY(-100%);
}
</style>
