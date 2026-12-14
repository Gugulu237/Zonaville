<template>
  <section v-if="item" class="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16 min-h-screen">
    <NuxtLink :to="'/'+locale+'/marketplace/'+item.category" class="text-sm text-turquoise-700">{{categoryText[item.category][fr?1:0]}}</NuxtLink>
    <h1 class="text-4xl font-serif font-bold mt-4">{{title}}</h1>
    <p class="text-charcoal-500 mt-2">{{item.neighborhood}}, {{item.city}} · {{item.region}}</p>
    <div v-if="item.image" class="mt-6 aspect-[16/9] overflow-hidden rounded-xl"><img :src="item.image" :alt="title" class="w-full h-full object-cover"/></div>
    <div class="grid lg:grid-cols-[2fr_1fr] gap-7 mt-7">
      <div><h2 class="text-2xl font-semibold mb-3">{{fr?'Description':'Description'}}</h2><p class="whitespace-pre-wrap text-charcoal-700">{{fr?item.description_fr||item.description:item.description||item.description_fr}}</p>
      <p v-if="item.area" class="mt-4">{{item.area}} m²</p><p v-if="item.category==='land' && item.area" class="mt-2">{{money(item.price/item.area,locale)}} / m²</p>
      <p v-if="item.category==='land'" class="mt-4 text-sm bg-cream-50 p-4 rounded-lg">{{fr?'Titre foncier déclaré par le vendeur :':'Land title declared by seller:'}} {{item.land_title==='declared_available'?(fr?'Disponible':'Available'):item.land_title==='not_available'?(fr?'Non disponible':'Not available'):(fr?'Non précisé':'Unspecified')}}. {{fr?'Vérifiez la propriété avec un professionnel indépendant avant tout paiement.':'Verify ownership independently before making any payment.'}}</p>
      <p v-if="item.category==='rent'&&item.advance_months!=null" class="mt-3">{{fr?'Avance (mois)':'Advance (months)'}} : {{item.advance_months}}</p>
      </div>
      <aside class="border border-cream-200 bg-white rounded-xl p-6 h-fit"><p class="text-2xl font-bold">{{item.category==='stays'?(fr?'Dès ':'From '):''}}{{money(item.price,locale)}} <small>{{item.category==='stays'?(fr?'/ nuit':'/ night'):item.category==='rent'?(fr?'/ mois':'/ month'):''}}</small></p><MarketplaceStayBooking v-if="item.category==='stays'" :key="item.id" :listing-id="item.id"/><p v-else class="text-sm text-charcoal-500 mt-4">{{fr?'Les demandes directes au propriétaire ne sont pas encore activées.':'Direct provider enquiries are not yet enabled.'}}</p><button @click="toggle(item)" class="mt-4 px-5 py-3 rounded-lg border border-turquoise-600 text-turquoise-700">{{isSaved(item)?(fr?'Retirer des favoris':'Remove from saved'):(fr?'Enregistrer':'Save property')}}</button></aside>
    </div>
  </section>
</template>
<script setup>
import {categoryText,money} from '~/utils/marketplace'
const route=useRoute(),{locale}=useI18n()
const fr=computed(()=>locale.value==='fr')
const {data:item,error}=await useAsyncData(()=> 'marketplace-detail-'+route.params.id,()=> $fetch('/api/marketplace/listing/'+encodeURIComponent(String(route.params.id))))
if(error.value)throw createError({statusCode:error.value.statusCode||503,statusMessage:error.value.statusCode===404?'Listing not found':'Catalogue unavailable'})
const title=computed(()=>fr.value?item.value?.title_fr||item.value?.title:item.value?.title||item.value?.title_fr)
const {toggle,isSaved}=useMarketplaceSaved()
useSeoMeta({title:()=>title.value+' | Zonaville',description:()=>String(fr.value?item.value?.description_fr||item.value?.description:item.value?.description||item.value?.description_fr).slice(0,155)})
useHead(()=>({link:[{rel:'canonical',href:'https://zonaville.com/'+locale.value+'/marketplace/listing/'+route.params.id}]}))
</script>
