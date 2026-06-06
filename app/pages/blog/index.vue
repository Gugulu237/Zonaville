<template>
  <div class="pt-24 min-h-screen bg-cream-50">
    <header class="py-20 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden" v-reveal>
      <div class="absolute inset-0 bg-turquoise-500/[0.02] -z-10"></div>
      <span class="text-turquoise-500 text-sm font-semibold tracking-widest uppercase mb-4 block">{{ t('blog.index.label') }}</span>
      <h1 class="font-serif text-4xl sm:text-5xl lg:text-6xl text-charcoal-900 font-bold mb-6">{{ t('blog.index.title') }}</h1>
      <p class="text-charcoal-600 text-lg max-w-2xl mx-auto font-light leading-relaxed">{{ t('blog.index.subtitle') }}</p>
      <div class="w-16 h-1 bg-turquoise-500 rounded-full mx-auto mt-10"></div>
    </header>

    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div v-if="pending" class="flex justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-turquoise-500"></div>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        <NuxtLink
          v-for="post in posts"
          :key="post.id"
          :to="`/${locale}/blog/${locale === 'fr' ? post.slug_fr : post.slug}`"
          class="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 border border-charcoal-100/50 flex flex-col"
          v-reveal
        >
          <div class="relative aspect-[16/10] overflow-hidden">
            <img :src="post.image" :alt="locale === 'fr' ? post.title_fr : post.title" class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
            <div class="absolute top-4 left-4">
              <span class="bg-white/90 backdrop-blur-sm text-turquoise-500 text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
                {{ locale === 'fr' ? post.category_fr : post.category }}
              </span>
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-charcoal-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>

          <div class="p-8 flex flex-col flex-grow">
            <div class="flex items-center gap-4 mb-4">
              <span class="text-charcoal-400 text-[10px] font-bold uppercase tracking-widest font-mono">{{ post.date }}</span>
              <span class="w-1 h-1 bg-charcoal-200 rounded-full"></span>
              <span class="text-charcoal-400 text-[10px] font-bold uppercase tracking-widest font-mono">{{ post.reading_time }} {{ t('blog.index.readingTime') }}</span>
            </div>
            <h2 class="font-serif text-2xl text-charcoal-800 group-hover:text-turquoise-500 transition-colors duration-300 mb-4 leading-snug font-bold">{{ locale === 'fr' ? post.title_fr : post.title }}</h2>
            <p class="text-charcoal-500 text-sm font-light leading-relaxed mb-8 line-clamp-3">{{ locale === 'fr' ? post.excerpt_fr : post.excerpt }}</p>
            <div class="mt-auto flex items-center text-turquoise-500 text-[10px] font-black tracking-widest uppercase gap-2 group-hover:gap-4 transition-all duration-300">
              {{ t('blog.index.readMore') }}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section class="bg-white py-24 border-t border-charcoal-100/50 overflow-hidden">
      <div class="max-w-4xl mx-auto px-4 text-center relative" v-reveal>
        <div class="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-turquoise-500/[0.03] rounded-full blur-3xl"></div>
        <h2 class="font-serif text-3xl sm:text-4xl text-charcoal-800 mb-8 leading-tight">{{ t('blog.index.ctaTitle') }}</h2>
        <NuxtLink
          :to="`/${locale}/apartments`"
          class="inline-flex items-center gap-3 bg-turquoise-500 hover:bg-turquoise-600 text-white px-10 py-5 rounded-2xl font-black tracking-widest text-[11px] shadow-xl shadow-turquoise-500/20 transition-all duration-500 hover:scale-105 uppercase"
        >
          {{ t('blog.index.ctaButton') }}
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t, locale } = useI18n()

useHead({
  title: 'Blog | Zonaville — Yaoundé Travel Guides',
  meta: [
    { name: 'description', content: 'Zonaville blog: travel guides, local insights, and tips for visiting Yaoundé, Cameroon.' },
    { property: 'og:title', content: 'Blog | Zonaville — Yaoundé Travel Guides' },
    { property: 'og:description', content: 'Zonaville blog: travel guides, local insights, and tips for visiting Yaoundé, Cameroon.' },
    { property: 'og:url', content: 'https://zonaville.com/en/blog' },
    { name: 'twitter:title', content: 'Blog | Zonaville — Yaoundé Travel Guides' },
    { name: 'twitter:description', content: 'Zonaville blog: travel guides, local insights, and tips for visiting Yaoundé, Cameroon.' }
  ]
})

const { data: posts, pending } = await useBlogData()
</script>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
