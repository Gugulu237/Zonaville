<template>
  <div>
    <section class="relative h-[50vh] min-h-[300px] flex items-center justify-center overflow-hidden">
      <div class="absolute inset-0 bg-cover bg-center ken-burns-slide" style="background-image: url('/hero about.jpg')"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/50"></div>
      <div class="relative z-10 text-center px-6">
        <h1 class="font-serif text-4xl sm:text-5xl text-white font-bold mb-4">{{ t('about.title') }}</h1>
        <div class="w-16 h-1 bg-turquoise-500 mx-auto rounded-full"></div>
      </div>
    </section>

    <section class="py-20 sm:py-28 bg-cream-50">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="space-y-8" v-reveal>
          <p class="text-charcoal-500 text-lg leading-relaxed">{{ t('about.p1') }}</p>
          <p class="text-charcoal-500 text-lg leading-relaxed">{{ t('about.p2') }}</p>
          <p class="text-charcoal-500 text-lg leading-relaxed">{{ t('about.p3') }}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16 reveal-stagger" v-reveal>
          <div class="text-center p-6">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-turquoise-500/10 flex items-center justify-center">
              <svg class="w-8 h-8 text-turquoise-500" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </div>
            <h3 class="font-serif text-lg font-semibold text-charcoal-800 mb-2">{{ locale === 'fr' ? 'Hospitalité' : 'Hospitality' }}</h3>
            <p class="text-charcoal-400 text-sm">{{ locale === 'fr' ? 'Un accueil chaleureux, comme à la maison.' : 'A warm welcome, just like home.' }}</p>
          </div>
          <div class="text-center p-6">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-forest-500/10 flex items-center justify-center">
              <svg class="w-8 h-8 text-forest-500" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
              </svg>
            </div>
            <h3 class="font-serif text-lg font-semibold text-charcoal-800 mb-2">{{ locale === 'fr' ? 'Confort' : 'Comfort' }}</h3>
            <p class="text-charcoal-400 text-sm">{{ locale === 'fr' ? 'Des espaces pensés pour votre bien-être.' : 'Spaces designed for your well-being.' }}</p>
          </div>
          <div class="text-center p-6">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-turquoise-500/10 flex items-center justify-center">
              <svg class="w-8 h-8 text-turquoise-500" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <h3 class="font-serif text-lg font-semibold text-charcoal-800 mb-2">{{ locale === 'fr' ? 'Confiance' : 'Trust' }}</h3>
            <p class="text-charcoal-400 text-sm">{{ locale === 'fr' ? 'Sécurité et fiabilité garanties.' : 'Guaranteed security and reliability.' }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t, locale } = useI18n()

useHead({
  title: 'About Zonaville | Furnished Apartments Yaoundé',
  meta: [
    { name: 'description', content: 'Learn about Zonaville — your trusted partner for furnished apartments and guest houses in Nsimeyong, Yaoundé, Cameroon.' },
    { property: 'og:title', content: 'About Zonaville | Furnished Apartments Yaoundé' },
    { property: 'og:description', content: 'Learn about Zonaville — your trusted partner for furnished apartments and guest houses in Nsimeyong, Yaoundé, Cameroon.' },
    { property: 'og:url', content: 'https://zonaville.com/en/about' },
    { property: 'og:image', content: 'https://zonaville.com/hero about.jpg' },
    { name: 'twitter:title', content: 'About Zonaville | Furnished Apartments Yaoundé' },
    { name: 'twitter:description', content: 'Learn about Zonaville — your trusted partner for furnished apartments and guest houses in Nsimeyong, Yaoundé, Cameroon.' }
  ]
})
</script>
