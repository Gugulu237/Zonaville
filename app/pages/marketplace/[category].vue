<template>
  <main class="bg-white min-h-screen pt-28 pb-16">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <NuxtLink :to="'/'+locale" class="text-sm text-turquoise-700">{{ fr?'Accueil':'Home' }}</NuxtLink>
      <h1 class="font-serif text-4xl font-bold mt-3 mb-2">{{ categoryText[category][fr?1:0] }} {{ fr?'au Cameroun':'in Cameroon' }}</h1>
      <p class="text-charcoal-500 mb-7">{{ categoryText[category][fr?3:2] }}</p>
      <MarketplaceSearch :initialCategory="category" />
      <p v-if="category==='stays'" class="mt-4 bg-cream-50 border border-cream-200 rounded-lg p-4 text-sm">{{ fr?'Les dates sont indicatives. La disponibilité doit être confirmée par l’hébergeur.':'Dates are a request preference. Availability must still be confirmed by the accommodation provider.' }}</p>
      <div class="flex items-center justify-between py-6 gap-4">
        <p class="text-sm text-charcoal-600">{{ fr ? filtered.length+' annonce(s)' : filtered.length+' listings' }}</p>
        <NuxtLink :to="'/'+locale+'/marketplace/'+category" class="text-sm text-turquoise-700">{{ fr?'Réinitialiser':'Clear filters' }}</NuxtLink>
      </div>
      <p v-if="error" role="alert" class="border border-red-200 rounded-lg p-5 text-red-700">{{ fr?'Impossible de charger les annonces.':'Unable to load listings.' }} <button @click="refresh()" class="underline">{{ fr?'Réessayer':'Retry' }}</button></p>
      <p v-else-if="status==='pending'||status==='idle'" class="text-sm">{{ fr?'Chargement…':'Loading…' }}</p>
      <div v-else-if="!filtered.length" class="border border-cream-200 rounded-xl p-10 text-center"><h2 class="font-semibold text-xl">{{ fr?'Aucun résultat':'No matching properties' }}</h2><p class="text-charcoal-500 mt-2">{{ fr?'Essayez un autre quartier ou élargissez votre recherche.':'Try another neighbourhood or broaden your search.' }}</p></div>
      <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        <MarketplaceCard v-for="item in filtered.slice(0,visible)" :key="item.source+item.id" :item="item" />
      </div>
      <button v-if="filtered.length>visible" @click="visible+=24" class="block mx-auto mt-8 border border-turquoise-600 text-turquoise-700 px-6 py-3 rounded-lg">{{ fr?'Voir plus':'Show more' }}</button>
    </div>
  </main>
</template>
<script setup>
import {categories,categoryText,matchListing} from '~/utils/marketplace'
const route=useRoute()
const {locale}=useI18n()
const fr=computed(()=>locale.value==='fr')
const category=computed(()=>String(route.params.category))
if(!categories.includes(category.value)) throw createError({statusCode:404,statusMessage:'Not found'})
const {data,error,status,refresh}=await useAsyncData(()=> 'marketplace-'+category.value,(_app,{signal})=> $fetch('/api/marketplace',{query:{category:category.value},signal,timeout:7500,retry:0}),{default:()=>[],lazy:true,server:!import.meta.dev,timeout:8000})
const filtered=computed(()=> (data.value||[]).filter(x=>x.category===category.value && matchListing(x,route.query)))
const visible=ref(24)
watch(()=>route.fullPath,()=>{visible.value=24})
useSeoMeta({title:()=>categoryText[category.value][fr.value?1:0]+(fr.value?' au Cameroun | Zonaville':' in Cameroon | Zonaville'),description:()=>categoryText[category.value][fr.value?3:2],robots:()=>Object.keys(route.query).length?'noindex,follow':'index,follow'})
useHead(()=>({link:[{rel:'canonical',href:'https://zonaville.com/'+locale.value+'/marketplace/'+category.value}]}))
</script>
