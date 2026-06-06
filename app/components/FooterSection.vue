<template>
  <footer class="bg-charcoal-900 text-cream-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12">
        <!-- Brand -->
        <div>
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-full bg-turquoise-500 flex items-center justify-center">
              <span class="text-cream-50 font-serif font-bold text-lg">Z</span>
            </div>
            <span class="font-serif text-2xl font-semibold text-cream-50">Zonaville</span>
          </div>
          <p class="text-cream-300/60 text-sm italic font-serif mb-4">{{ t('footer.tagline') }}</p>
          <p class="text-cream-300/50 text-xs leading-relaxed">
            Appartement meuble a yaounde | Location meuble yaounde | Appartements meublés à Yaoundé | Hotel yaounde pas cher
          </p>
        </div>

        <!-- Quick Links -->
        <div>
          <h4 class="font-serif text-lg font-semibold text-cream-50 mb-4">Quick Links</h4>
          <ul class="space-y-3">
            <li v-for="link in navLinks" :key="link.name">
              <NuxtLink :to="link.to" class="text-cream-300/70 hover:text-turquoise-400 transition-colors duration-300 text-sm">
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Our Suites -->
        <div>
          <h4 class="font-serif text-lg font-semibold text-cream-50 mb-4">{{ t('nav.apartments') }}</h4>
          <ul class="space-y-3">
            <li v-for="apt in roomLinks" :key="apt.id">
              <NuxtLink :to="`/${locale}/apartments/${apt.id}`" class="text-cream-300/70 hover:text-turquoise-400 transition-colors duration-300 text-sm">
                {{ apt.name }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Contact Info -->
        <div>
          <h4 class="font-serif text-lg font-semibold text-cream-50 mb-4">{{ t('contact.title') }}</h4>
          <div class="space-y-3 text-sm">
            <div class="flex items-start gap-3">
              <svg class="w-5 h-5 text-turquoise-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span class="text-cream-300/70">{{ t('contact.address') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <svg class="w-5 h-5 text-turquoise-400 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span class="text-cream-300/70">{{ t('contact.phone') }}</span>
            </div>
            <div class="flex items-center gap-3">
              <svg class="w-5 h-5 text-turquoise-400 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span class="text-cream-300/70">{{ t('contact.email') }}</span>
            </div>
          </div>
          <div class="flex items-center gap-4 mt-6">
            <a href="https://wa.me/237670022105" target="_blank" rel="noopener" class="w-10 h-10 rounded-full bg-charcoal-700 flex items-center justify-center hover:bg-forest-500 transition-colors duration-300">
              <svg class="w-5 h-5 text-cream-200" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Bar -->
    <div class="border-t border-charcoal-700/50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <Transition name="sitemap">
          <div v-if="isSitemapExpanded" class="py-12 border-b border-charcoal-700/30">
            <div class="grid grid-cols-1 lg:grid-cols-5 gap-12">
              <div>
                <h5 class="text-[10px] font-black uppercase tracking-[0.3em] text-turquoise-500 mb-6">{{ t('sitemap.core') }}</h5>
                <ul class="space-y-3">
                  <li v-for="link in sitemapCore" :key="link.path">
                    <NuxtLink :to="`/${locale}/${link.path}`" class="text-[11px] text-cream-300/50 hover:text-turquoise-400 transition-colors uppercase tracking-widest font-bold">
                      {{ link.name }}
                    </NuxtLink>
                  </li>
                </ul>
              </div>
              <div>
                <h5 class="text-[10px] font-black uppercase tracking-[0.3em] text-turquoise-500 mb-6">{{ t('sitemap.accommodations') }}</h5>
                <ul class="space-y-3">
                  <li v-for="apt in sitemapApartments" :key="apt.id">
                    <NuxtLink :to="`/${locale}/apartments/${apt.id}`" class="text-[11px] text-cream-300/50 hover:text-turquoise-400 transition-colors uppercase tracking-widest font-bold">
                      {{ apt.name }} {{ locale === 'fr' ? 'Meublé' : 'Unit' }}
                    </NuxtLink>
                  </li>
                </ul>
              </div>
              <div>
                <h5 class="text-[10px] font-black uppercase tracking-[0.3em] text-turquoise-500 mb-6">{{ t('sitemap.neighborhoods') }}</h5>
                <ul class="space-y-3">
                  <li v-for="n in sitemapNeighborhoods" :key="n">
                    <NuxtLink :to="`/${locale}/apartments`" class="text-[11px] text-cream-300/50 hover:text-turquoise-400 transition-colors uppercase tracking-widest font-bold">
                      {{ n }} Yaoundé
                    </NuxtLink>
                  </li>
                </ul>
              </div>
              <div>
                <h5 class="text-[10px] font-black uppercase tracking-[0.3em] text-turquoise-500 mb-6">{{ t('sitemap.searches') }}</h5>
                <ul class="space-y-2">
                  <li v-for="(keyword, key) in sitemapKeywords" :key="key">
                    <NuxtLink :to="`/${locale}/apartments`" class="text-[10px] text-cream-300/30 hover:text-turquoise-400 transition-colors uppercase tracking-tighter block leading-tight hover:translate-x-1 transition-transform font-medium">
                      {{ keyword }}
                    </NuxtLink>
                  </li>
                </ul>
              </div>
              <div class="lg:col-span-1">
                <h5 class="text-[10px] font-black uppercase tracking-[0.3em] text-turquoise-500 mb-6">Visual Location</h5>
                <div class="w-full aspect-video lg:aspect-square rounded-2xl overflow-hidden grayscale hover:grayscale-0 transition-all duration-700 ring-1 ring-charcoal-700 shadow-2xl">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3981.25471649987!2d11.4936306!3d3.8347209!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x108bcf9a4a4b4b4b%3A0x4a4b4b4b4b4b4b4b!2sNsimeyong%2C%20Yaound%C3%A9!5e0!3m2!1sen!2scm!4v1713512345678!5m2!1sen!2scm"
                    width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
                <p class="mt-4 text-[9px] text-cream-300/40 uppercase tracking-[0.2em] leading-relaxed">{{ t('sitemap.address_precise') }}</p>
              </div>
            </div>
          </div>
        </Transition>

        <div class="py-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <p class="text-cream-300/40 text-[10px] uppercase tracking-[0.3em]">{{ t('footer.rights') }}</p>
          <button
            @click="isSitemapExpanded = !isSitemapExpanded"
            class="group flex items-center gap-4 px-8 py-3 rounded-full bg-[#0D9488] border border-teal-500 hover:bg-teal-700 transition-all duration-500 shadow-xl shadow-teal-900/40"
          >
            <span class="text-[9px] font-black uppercase tracking-[0.4em] text-white">
              {{ isSitemapExpanded ? (locale === 'fr' ? 'Masquer le répertoire' : 'Hide Visual Directory') : t('footer.explore_map') }}
            </span>
            <div
              class="w-6 h-6 rounded-full bg-charcoal-900 flex items-center justify-center text-cream-200 transition-transform duration-700"
              :class="{ 'rotate-180 bg-turquoise-500 shadow-lg shadow-turquoise-500/20': isSitemapExpanded }"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </button>
          <div class="flex items-center gap-8">
            <span class="text-[9px] font-bold text-cream-300/10 uppercase tracking-[0.4em]">Surgical Precision Logistics</span>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, computed } from 'vue'

const { t, locale } = useI18n()
const isSitemapExpanded = ref(false)

const navLinks = computed(() => [
  { name: 'home', to: `/${locale.value}`, label: t('nav.home') },
  { name: 'about', to: `/${locale.value}/about`, label: t('nav.about') },
  { name: 'apartments', to: `/${locale.value}/apartments`, label: t('nav.apartments') },
  { name: 'contact', to: `/${locale.value}/contact`, label: t('nav.contact') },
  { name: 'sitemap', to: `/${locale.value}/sitemap`, label: t('sitemap.title') }
])

const roomLinks = computed(() => [
  { id: 'full_option', name: t('apartments_list.full_option.name') },
  { id: 'furnished_2br', name: t('apartments_list.furnished_2br.name') },
  { id: 'classic_1br', name: t('apartments_list.classic_1br.name') },
  { id: 'one_br', name: t('apartments_list.one_br.name') },
  { id: 'classic_modern', name: t('apartments_list.classic_modern.name') }
])

const sitemapCore = [
  { name: 'Global Hub', path: '' },
  { name: 'Luxury Living', path: 'about' },
  { name: 'Guest Insights', path: 'blog' },
  { name: 'VIP Concierge', path: 'contact' }
]

const sitemapApartments = [
  { id: 'full_option', name: 'Premium 1BR' },
  { id: 'furnished_2br', name: 'Grand 2BR' },
  { id: 'classic_1br', name: 'Elegance 1BR' },
  { id: 'one_br', name: 'URBAN ONE' },
  { id: 'classic_modern', name: 'VOGUE Modern' }
]

const sitemapNeighborhoods = ['Bastos Elite', 'Damas Gateway', 'Nsimeyong Heights', 'Golf Estates', 'Centre Ville']

const sitemapKeywords = computed(() => [
  t('sitemap.keywords.affordable'),
  t('sitemap.keywords.central'),
  t('sitemap.keywords.rent'),
  t('sitemap.keywords.cheap'),
  t('sitemap.keywords.two_br'),
  t('sitemap.keywords.location'),
  t('sitemap.keywords.short_stay'),
  t('sitemap.keywords.luxury')
])
</script>

<style scoped>
.sitemap-enter-active, .sitemap-leave-active {
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: 500px;
  opacity: 1;
}
.sitemap-enter-from, .sitemap-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}
</style>
