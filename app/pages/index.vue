<template>
  <div class="bg-white">
    <section class="bg-cream-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-9">
        <div class="grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-14 items-center">
          <div class="py-3 lg:py-10">
            <p class="text-sm font-semibold text-turquoise-700 mb-5">{{ fr ? 'Immobilier & séjours au Cameroun' : 'Real estate & stays in Cameroon' }}</p>
            <h1 class="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-charcoal-900 leading-tight">{{ fr ? 'Trouvez le bien qui vous correspond.' : 'Find the right place for your next chapter.' }}</h1>
            <p class="mt-5 max-w-xl text-base sm:text-lg text-charcoal-600 leading-relaxed">{{ fr ? 'Réservez un séjour, trouvez une maison, un appartement ou un terrain partout au Cameroun.' : 'Discover furnished stays, homes, rentals and land across Cameroon, all in one place.' }}</p>
          </div>
          <div class="rounded-2xl overflow-hidden relative aspect-[16/10] bg-cream-200">
            <img src="/IMG_0894-scaled.jpg" :alt="fr ? 'Appartement meublé Zonaville à Yaoundé' : 'Zonaville furnished apartment in Yaoundé'" fetchpriority="high" class="w-full h-full object-cover" />
            <span class="absolute left-3 bottom-3 bg-white px-3 py-2 rounded-lg text-xs font-semibold">Zonaville Guest House · Yaoundé</span>
          </div>
        </div>
        <div class="mt-7"><MarketplaceSearch /></div>
      </div>
    </section>
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h2 class="font-serif text-3xl font-bold mb-6">{{ fr ? 'Explorez nos services' : 'Explore the marketplace' }}</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <NuxtLink v-for="cat in categories" :key="cat" :to="'/' + locale + '/marketplace/' + cat" class="border border-cream-200 rounded-xl p-5 hover:border-turquoise-500 bg-white">
          <h3 class="font-semibold text-lg text-charcoal-900">{{ categoryText[cat][fr ? 1 : 0] }}</h3>
          <p class="text-sm text-charcoal-500 mt-2">{{ categoryText[cat][fr ? 3 : 2] }}</p>
        </NuxtLink>
      </div>
    </section>
    <section v-for="cat in categories" :key="cat" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
      <div class="flex items-center justify-between gap-4 mb-5">
        <h2 class="font-serif text-2xl sm:text-3xl font-bold">{{ headings[cat] }}</h2>
        <NuxtLink :to="'/' + locale + '/marketplace/' + cat" class="text-sm font-semibold text-turquoise-700 shrink-0">{{ fr ? 'Tout voir' : 'View all' }}</NuxtLink>
      </div>
      <div v-if="items(cat).length" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MarketplaceCard v-for="item in items(cat)" :key="item.source+item.id" :item="item" />
      </div>
      <p v-else-if="status==='pending'||status==='idle'" class="border border-cream-200 rounded-xl p-5 text-sm text-charcoal-500" role="status">{{fr?'Chargement des annonces…':'Loading listings…'}}</p>
      <div v-else-if="error" class="border border-cream-200 rounded-xl p-5 text-sm text-charcoal-600" role="alert">{{fr?'Le catalogue est temporairement indisponible.':'The catalogue is temporarily unavailable.'}} <button type="button" @click="refresh()" class="underline font-semibold text-turquoise-700">{{fr?'Réessayer':'Retry'}}</button></div>
      <p v-else class="border border-cream-200 rounded-xl p-5 text-sm text-charcoal-500">{{fr?'Aucune annonce disponible pour le moment.':'No listings available at the moment.'}}</p>
    </section>
    <section class="bg-cream-50 py-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="font-serif text-3xl font-bold">{{ fr ? 'Explorez le Cameroun' : 'Explore Cameroon' }}</h2>
        <p class="text-charcoal-500 mt-2">{{ fr ? 'Recherchez des biens dans votre ville.' : 'Search for properties in your preferred city.' }}</p>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
          <NuxtLink v-for="city in cities" :key="city" :to="{path:'/'+locale+'/marketplace/stays',query:{location:city}}" class="bg-white border border-cream-200 rounded-lg px-4 py-3 text-sm font-medium hover:border-turquoise-500">{{ city }}</NuxtLink>
        </div>
      </div>
    </section>
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div class="rounded-2xl bg-turquoise-700 text-white p-7 sm:p-10 flex flex-col sm:flex-row gap-6 sm:items-center justify-between">
        <div><h2 class="font-serif text-3xl font-bold">{{ fr ? 'Vous avez un bien à proposer ?' : 'Have a property to list?' }}</h2><p class="mt-2 text-white/90">{{ fr ? 'Préparez votre annonce et rejoignez la communauté Zonaville.' : 'Prepare your listing and join the Zonaville property community.' }}</p></div>
        <NuxtLink :to="'/'+locale+'/marketplace/new'" class="bg-white text-turquoise-700 font-semibold rounded-lg px-6 py-3 shrink-0 text-center">{{ fr ? 'Publier un bien' : 'List your property' }}</NuxtLink>
      </div>
      <div class="flex flex-wrap gap-5 mt-8 text-sm text-turquoise-700">
        <NuxtLink :to="'/'+locale+'/about'">Zonaville Guest House</NuxtLink><NuxtLink :to="'/'+locale+'/blog'">{{ fr ? 'Conseils et actualités' : 'Guides and resources' }}</NuxtLink><NuxtLink :to="'/'+locale+'/contact'">{{ fr ? 'Nous contacter' : 'Contact us' }}</NuxtLink>
      </div>
    </section>
  </div>
</template>
<script setup>
import { categories, categoryText, cities } from '~/utils/marketplace'
const {locale} = useI18n()
const fr = computed(()=>locale.value==='fr')
// Development preview loads the shell first; production retains server-rendered catalogue data.
const { data, error, status, refresh } = await useAsyncData('marketplace-home',(_app,{signal})=> $fetch('/api/marketplace',{signal,timeout:7500,retry:0}),{default:()=>[],lazy:true,server:!import.meta.dev,timeout:8000})
const headings = computed(()=>fr.value ? {stays:'Hébergements à découvrir',buy:'Biens à vendre',rent:'Locations longue durée',land:'Terrains à vendre'} : {stays:'Discover places to stay',buy:'Properties for sale',rent:'Long-term rentals',land:'Land for sale'})
function items(cat) { return (data.value || []).filter(x=>x.category===cat).slice(0,4) }
useSeoMeta({title:()=>fr.value?'Zonaville | Immobilier et hébergements au Cameroun':'Zonaville | Book, rent and buy properties in Cameroon',description:()=>fr.value?'Découvrez des appartements meublés, maisons, locations et terrains à vendre au Cameroun.':'Find furnished apartments, houses for sale, long-term rentals and land across Cameroon.'})
useHead(()=>({link:[{rel:'canonical',href:'https://zonaville.com/'+locale.value}]}))
</script>
