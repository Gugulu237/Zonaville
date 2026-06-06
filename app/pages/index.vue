<template>
  <div>
    <HeroSection />

    <section class="py-20 sm:py-28 bg-cream-50">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center" v-reveal>
        <div class="inline-block mb-6">
          <div class="w-12 h-1 bg-turquoise-500 rounded-full mx-auto"></div>
        </div>
        <p class="text-charcoal-500 text-lg sm:text-xl leading-relaxed font-light">{{ t('intro') }}</p>
      </div>
    </section>

    <section class="py-20 sm:py-28 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16" v-reveal>
          <span class="text-turquoise-500 text-sm font-semibold tracking-widest uppercase mb-3 block">{{ t('sections.affordable') }}</span>
          <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl text-charcoal-800 font-bold">{{ t('sections.apartments') }}</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 reveal-stagger items-start" v-reveal>
          <ApartmentCard
            v-for="(apt, key) in highlightedApartments"
            :key="key"
            :apartment="apt"
            :apartment-key="key"
          />
        </div>

        <div class="mt-16 text-center" v-reveal>
          <NuxtLink
            :to="`/${locale}/apartments`"
            class="inline-flex items-center gap-3 text-turquoise-600 font-bold tracking-widest uppercase text-xs group hover:text-turquoise-500 transition-colors duration-300"
          >
            {{ t('nav.apartments') }}
            <svg class="w-5 h-5 transform transition-transform duration-300 group-hover:translate-x-2" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </NuxtLink>
        </div>
      </div>
    </section>

    <InteractiveFeatures />
    <FeatureSection />
    <PhotoGallery />
    <TestimonialSection />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const { t, locale } = useI18n()

useHead({
  title: 'Zonaville | Furnished Apartments in Yaoundé, Cameroon',
  meta: [
    { name: 'description', content: 'Zonaville offers furnished apartments and guest houses in Yaoundé, Cameroon. Comfortable, affordable and modern accommodation in Nsimeyong.' },
    { property: 'og:title', content: 'Zonaville | Furnished Apartments in Yaoundé, Cameroon' },
    { property: 'og:description', content: 'Zonaville offers furnished apartments and guest houses in Yaoundé, Cameroon. Comfortable, affordable and modern accommodation in Nsimeyong.' },
    { property: 'og:url', content: 'https://zonaville.com/en' },
    { name: 'twitter:title', content: 'Zonaville | Furnished Apartments in Yaoundé, Cameroon' },
    { name: 'twitter:description', content: 'Zonaville offers furnished apartments and guest houses in Yaoundé, Cameroon. Comfortable, affordable and modern accommodation in Nsimeyong.' }
  ]
})

const ROOM_KEYS = ['full_option', 'furnished_2br', 'classic_1br', 'one_br', 'classic_modern']

const apartmentImages = {
  full_option: ['/IMG_0894-scaled.jpg', '/beautiful guest houses in Yaounde.avif', '/apartement meuble Yaounde.avif'],
  furnished_2br: ['/IMG_0920-scaled.jpg', '/zonaville guest house.avif', '/luxury guesthouse in yaounde.avif'],
  classic_1br: ['/zonaville luxury and comfort guesthouse yaounde.avif', '/zonaville guesthouse.avif', '/zonavilles best guesthouse yaounde.avif'],
  one_br: ['/upgrade zonaville1.avif', '/upgrade zonaville2.avif', '/upgrade zonaville3.avif'],
  classic_modern: ['/morden2.avif', '/mordern3.avif', '/morden4.avif']
}

function getAmenities(key) {
  const lang = locale.value
  const data = lang === 'fr'
    ? {
        full_option: ['Wi-Fi Fibre', 'Eau Chaude', 'Cuisine Complète', 'TV Premium', 'Parking Sécurisé', 'Sécurité', 'Grand Balcon'],
        furnished_2br: ['Wi-Fi', 'Eau Chaude', 'Cuisine Familiale', 'TV', 'Parking Privé', 'Sécurité', 'Accès Jardin'],
        classic_1br: ['Wi-Fi', 'Eau Chaude', 'Kitchenette', 'TV', 'Sécurité', 'Climatisation'],
        one_br: ['Wi-Fi', 'Eau Chaude', 'Kitchenette', 'TV', 'Sécurité'],
        classic_modern: ['Wi-Fi Fibre', 'Eau Chaude', 'Cuisine de Chef', 'Smart TV', 'Parking Sécurisé', 'Sécurité']
      }
    : {
        full_option: ['Fiber Wi-Fi', 'Hot Water', 'Full Kitchen', 'Premium TV', 'Secure Parking', 'Security', 'Large Balcony'],
        furnished_2br: ['Wi-Fi', 'Hot Water', 'Family Kitchen', 'TV', 'Private Parking', 'Security', 'Garden Access'],
        classic_1br: ['Wi-Fi', 'Hot Water', 'Kitchenette', 'TV', 'Security', 'Air Conditioning'],
        one_br: ['Wi-Fi', 'Hot Water', 'Kitchenette', 'TV', 'Security'],
        classic_modern: ['Fiber Wi-Fi', 'Hot Water', 'Chef Kitchen', 'Smart TV', 'Secure Parking', 'Security']
      }
  return data[key] || []
}

const highlightedApartments = computed(() => {
  const result = {}
  ROOM_KEYS.slice(0, 3).forEach(k => {
    result[k] = {
      name: t(`apartments_list.${k}.name`),
      location: t(`apartments_list.${k}.location`),
      price: t(`apartments_list.${k}.price`),
      description: t(`apartments_list.${k}.description`),
      amenities: getAmenities(k),
      guests: t(`apartments_list.${k}.guests`),
      bedrooms: t(`apartments_list.${k}.bedrooms`),
      image: apartmentImages[k][0],
      images: apartmentImages[k]
    }
  })
  return result
})
</script>
