<template>
  <div>
    <section class="relative h-[50vh] min-h-[300px] flex items-center justify-center overflow-hidden">
      <div class="absolute inset-0 bg-cover bg-center ken-burns-slide" style="background-image: url('/IMG_0894-scaled.jpg')"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/50"></div>
      <div class="relative z-10 text-center px-6">
        <h1 class="font-serif text-4xl sm:text-5xl text-white font-bold mb-4">{{ t('nav.apartments') }}</h1>
        <p class="text-cream-200 text-lg">{{ t('sections.affordable') }}</p>
      </div>
    </section>

    <section class="py-20 sm:py-28 bg-cream-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16" v-reveal>
          <h2 class="font-serif text-3xl sm:text-4xl text-charcoal-800 font-bold mb-4">{{ t('sections.apartments') }}</h2>
          <p class="text-charcoal-400 max-w-2xl mx-auto">{{ t('sections.minimalist') }}</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 reveal-stagger items-start" v-reveal>
          <ApartmentCard
            v-for="apt in apartments"
            :key="apt.id"
            :apartment="adaptForCard(apt)"
            :apartment-key="apt.id"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t, locale } = useI18n()

useHead({
  title: 'Apartments | Zonaville — Furnished Apartments in Yaoundé',
  meta: [
    { name: 'description', content: 'Browse all furnished apartments at Zonaville in Nsimeyong, Yaoundé. 5 apartment types from 12,500 FCFA/night. Book directly or on Airbnb.' },
    { property: 'og:title', content: 'Apartments | Zonaville — Furnished Apartments in Yaoundé' },
    { property: 'og:description', content: 'Browse all furnished apartments at Zonaville in Nsimeyong, Yaoundé. 5 apartment types from 12,500 FCFA/night. Book directly or on Airbnb.' },
    { property: 'og:url', content: 'https://zonaville.com/en/apartments' },
    { name: 'twitter:title', content: 'Apartments | Zonaville — Furnished Apartments in Yaoundé' },
    { name: 'twitter:description', content: 'Browse all furnished apartments at Zonaville in Nsimeyong, Yaoundé. 5 apartment types from 12,500 FCFA/night. Book directly or on Airbnb.' }
  ]
})

const { data: apartments } = await useApartmentData()

function adaptForCard(apt) {
  const fr = locale.value === 'fr'
  return {
    name: fr ? apt.name_fr : apt.name,
    location: apt.location,
    price: fr ? apt.price_label_fr : apt.price_label,
    description: fr ? apt.description_fr : apt.description,
    amenities: fr ? apt.amenities_fr : apt.amenities,
    guests: fr ? apt.guests_label_fr : apt.guests_label,
    bedrooms: fr ? apt.bedrooms_label_fr : apt.bedrooms_label,
    image: apt.image,
    images: apt.images
  }
}
</script>
