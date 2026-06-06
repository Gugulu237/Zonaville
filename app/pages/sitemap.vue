<template>
  <div>
    <section class="relative h-[40vh] min-h-[300px] flex items-center justify-center overflow-hidden">
      <div class="absolute inset-0 bg-cover bg-center ken-burns-slide" style="background-image: url('/hero2.avif')"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60"></div>
      <div class="relative z-10 text-center px-6">
        <h1 class="font-serif text-4xl sm:text-5xl text-white font-bold mb-4">{{ t('sitemap.title') }}</h1>
        <p class="text-cream-200 text-lg sm:text-xl font-light max-w-2xl mx-auto">{{ t('sitemap.subtitle') }}</p>
      </div>
    </section>

    <section class="py-20 sm:py-28 bg-cream-50">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="space-y-12">

          <!-- Core Pages -->
          <div class="relative pl-8 md:pl-12 border-l-2 border-turquoise-200/50 pb-8" v-reveal>
            <div class="absolute top-0 -left-[9px] w-4 h-4 rounded-full bg-turquoise-500 shadow-md shadow-turquoise-500/20"></div>
            <h2 class="font-serif text-2xl text-charcoal-800 font-bold mb-8 flex items-center gap-4">
              <span class="text-turquoise-500">01.</span> {{ t('sitemap.core') }}
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <NuxtLink
                v-for="link in corePages"
                :key="link.path"
                :to="`/${locale}/${link.path}`"
                class="group bg-white rounded-2xl p-6 border border-cream-200 hover:border-turquoise-400/30 hover:shadow-xl hover:shadow-turquoise-500/5 transition-all duration-500"
              >
                <h3 class="font-serif text-lg text-charcoal-700 group-hover:text-turquoise-600 transition-colors mb-2">{{ link.name }}</h3>
                <p class="text-charcoal-400 text-xs leading-relaxed">{{ link.desc }}</p>
              </NuxtLink>
            </div>
          </div>

          <!-- Accommodations -->
          <div class="relative pl-8 md:pl-12 border-l-2 border-turquoise-200/50 pb-8" v-reveal>
            <div class="absolute top-0 -left-[9px] w-4 h-4 rounded-full bg-turquoise-500 shadow-md shadow-turquoise-500/20"></div>
            <h2 class="font-serif text-2xl text-charcoal-800 font-bold mb-8 flex items-center gap-4">
              <span class="text-turquoise-500">02.</span> {{ t('sitemap.accommodations') }}
            </h2>
            <div class="space-y-6">
              <div
                v-for="(area, areaKey) in neighborhoods"
                :key="areaKey"
                class="bg-white rounded-3xl border border-cream-200 overflow-hidden transition-all duration-500 hover:shadow-lg"
              >
                <button @click="toggleArea(areaKey)" class="w-full px-8 py-6 flex items-center justify-between text-left group">
                  <div class="flex items-center gap-4">
                    <div class="w-10 h-10 rounded-full bg-turquoise-50 flex items-center justify-center text-turquoise-600 group-hover:bg-turquoise-500 group-hover:text-white transition-all duration-500">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                    <div>
                      <h3 class="font-serif text-xl text-charcoal-800">{{ area.name }}</h3>
                      <p class="text-charcoal-400 text-xs">{{ area.tagline }}</p>
                    </div>
                  </div>
                  <svg class="w-5 h-5 text-charcoal-300 transition-transform duration-500" :class="{ 'rotate-180': expandedAreas[areaKey] }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                <Transition name="expand">
                  <div v-show="expandedAreas[areaKey]" class="px-8 pb-8 pt-2">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <NuxtLink
                        v-for="apt in area.apartments"
                        :key="apt.id"
                        :to="`/${locale}/apartments/${apt.id}`"
                        class="p-4 bg-cream-50 rounded-xl border border-cream-200 hover:border-turquoise-400/40 hover:bg-white transition-all duration-300"
                      >
                        <span class="text-sm font-semibold text-charcoal-700 block mb-1">{{ apt.name }}</span>
                        <span class="text-[10px] text-turquoise-600 uppercase tracking-widest font-bold">{{ apt.price }}</span>
                      </NuxtLink>
                    </div>
                  </div>
                </Transition>
              </div>
            </div>
          </div>

          <!-- Blog Content -->
          <div class="relative pl-8 md:pl-12 border-l-2 border-turquoise-200/50 pb-8" v-reveal>
            <div class="absolute top-0 -left-[9px] w-4 h-4 rounded-full bg-turquoise-500 shadow-md shadow-turquoise-500/20"></div>
            <h2 class="font-serif text-2xl text-charcoal-800 font-bold mb-8 flex items-center gap-4">
              <span class="text-turquoise-500">03.</span> {{ t('sitemap.content') }}
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <NuxtLink
                v-for="post in blogPosts"
                :key="post.slug"
                :to="`/${locale}/blog/${post.slug}`"
                class="relative h-48 rounded-2xl overflow-hidden group shadow-sm hover:shadow-xl transition-all duration-500"
              >
                <img :src="post.image" :alt="post.title" class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div class="absolute bottom-5 left-5 right-5">
                  <span class="text-[9px] font-black uppercase tracking-widest text-turquoise-400 mb-2 block">{{ post.category }}</span>
                  <h3 class="text-white text-sm font-bold leading-tight line-clamp-2">{{ post.title }}</h3>
                </div>
              </NuxtLink>
            </div>
          </div>

        </div>
      </div>
    </section>

    <section class="py-12 bg-white border-t border-cream-200">
      <div class="max-w-4xl mx-auto px-6 text-center">
        <p class="text-[10px] font-bold text-charcoal-300 uppercase tracking-[0.3em]">
          Zonaville site architecture • last updated June 2026
        </p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import enBlog from '../../i18n/locales/en/blog.json'
import frBlog from '../../i18n/locales/fr/blog.json'

const { t, locale } = useI18n()

useHead({
  title: 'Sitemap | Zonaville — Furnished Apartments Yaoundé',
  meta: [{ name: 'description', content: 'Complete directory of Zonaville — furnished apartments, blog articles, and neighborhoods in Yaoundé, Cameroon.' }]
})

const expandedAreas = reactive({ nsimeyong: true, damas: false, centre_ville: false })
const toggleArea = (key) => { expandedAreas[key] = !expandedAreas[key] }

const corePages = computed(() => [
  { path: '', name: t('nav.home'), desc: 'Our main landing page with essential overview.' },
  { path: 'apartments', name: t('nav.apartments'), desc: 'Browse all our furnished guest rooms.' },
  { path: 'blog', name: t('nav.blog'), desc: 'Travel guides and local insights for Yaoundé.' },
  { path: 'about', name: t('nav.about'), desc: 'Learn about our mission and hospitality values.' },
  { path: 'contact', name: t('nav.contact'), desc: 'Get in touch or book directly on WhatsApp.' }
])

const neighborhoods = computed(() => ({
  nsimeyong: {
    name: 'Nsimeyong',
    tagline: 'Prestigious & Quiet',
    apartments: [
      { id: 'full_option', name: t('apartments_list.full_option.name'), price: t('apartments_list.full_option.price') },
      { id: 'furnished_2br', name: t('apartments_list.furnished_2br.name'), price: t('apartments_list.furnished_2br.price') },
      { id: 'classic_1br', name: t('apartments_list.classic_1br.name'), price: t('apartments_list.classic_1br.price') }
    ]
  },
  damas: {
    name: 'Damas',
    tagline: 'Vibrant Hub & Shopping',
    apartments: [
      { id: 'one_br', name: t('apartments_list.one_br.name'), price: t('apartments_list.one_br.price') },
      { id: 'classic_modern', name: t('apartments_list.classic_modern.name'), price: t('apartments_list.classic_modern.price') }
    ]
  },
  centre_ville: {
    name: 'Centre Ville',
    tagline: 'Heart of Yaoundé',
    apartments: [
      { id: 'full_option', name: t('apartments_list.full_option.name'), price: t('apartments_list.full_option.price') }
    ]
  }
}))

const blogByLocale = { en: enBlog, fr: frBlog }
const blogPosts = computed(() =>
  (blogByLocale[locale.value] || blogByLocale.en).posts.map(post => ({
    slug: post.slug,
    title: post.title,
    category: post.category || 'Local Guide',
    image: post.image || '/hero1.jpg'
  }))
)
</script>

<style scoped>
.expand-enter-active, .expand-leave-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  max-height: 400px;
  opacity: 1;
  overflow: hidden;
}
.expand-enter-from, .expand-leave-to {
  max-height: 0;
  opacity: 0;
  padding-bottom: 0 !important;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
