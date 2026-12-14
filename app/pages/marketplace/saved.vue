<template>
  <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 min-h-screen">
    <h1 class="font-serif font-bold text-4xl mb-3">{{ fr?'Biens enregistrés':'Saved properties' }}</h1>
    <p class="text-sm text-charcoal-500 mb-8">{{ fr?'Vos favoris sont enregistrés sur cet appareil.':'Your favourites are saved on this device.' }}</p>
    <p v-if="error" role="alert">{{ fr?'Catalogue indisponible.':'Catalogue unavailable.' }} <button @click="refresh()" class="underline text-turquoise-700">{{fr?'Réessayer':'Retry'}}</button></p>
    <p v-else-if="!ready||status==='pending'||status==='idle'">{{ fr?'Chargement…':'Loading…' }}</p>
    <div v-else-if="!items.length" class="border border-cream-200 p-7 rounded-xl bg-white"><p>{{ fr?'Aucun bien enregistré.':'No saved properties yet.' }}</p><NuxtLink :to="'/'+locale+'/marketplace/buy'" class="text-turquoise-700 mt-3 inline-block">{{ fr?'Découvrir les biens':'Explore properties' }}</NuxtLink></div>
    <div v-else class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5"><MarketplaceCard v-for="item in items" :key="item.source+item.id" :item="item" /></div>
  </section>
</template>
<script setup>
const {locale}=useI18n()
const fr=computed(()=>locale.value==='fr')
const {isSaved,ready}=useMarketplaceSaved()
const {data,error,status,refresh}=await useAsyncData('marketplace-saved-catalogue',(_app,{signal})=> $fetch('/api/marketplace',{signal,timeout:7500,retry:0}),{default:()=>[],lazy:true,server:false,timeout:8000})
const items=computed(()=> (data.value||[]).filter(isSaved))
useSeoMeta({robots:'noindex,nofollow',title:()=>fr.value?'Favoris | Zonaville':'Saved properties | Zonaville'})
</script>
