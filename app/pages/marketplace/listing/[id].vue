<template>
 <section v-if="item" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 min-h-screen">
   <nav class="text-sm text-charcoal-500"><NuxtLink :to="'/'+locale" class="text-turquoise-700">{{fr?'Accueil':'Home'}}</NuxtLink> / <NuxtLink :to="'/'+locale+'/marketplace/'+item.category" class="text-turquoise-700">{{categoryText[item.category][fr?1:0]}}</NuxtLink></nav>
   <div class="flex items-start justify-between gap-4 mt-4"><div><p class="text-sm text-turquoise-700 font-semibold">{{labelForType(item.category,item.property_type,fr)}}</p><h1 class="text-3xl sm:text-4xl font-serif font-bold mt-2">{{title}}</h1><p class="text-charcoal-500 mt-2">{{item.neighborhood}}, {{item.city}} · {{item.region}}</p></div><button @click="toggle(item)" type="button" :aria-pressed="isSaved(item)" class="border border-cream-200 rounded-full p-3 text-turquoise-700" :aria-label="fr?'Favoris':'Save property'"><Heart :size="22" :fill="isSaved(item)?'currentColor':'none'"/></button></div>
   <MarketplaceGallery :images="item.images||[]" :title="title"/>
   <div class="grid lg:grid-cols-[minmax(0,1fr)_350px] gap-8 mt-7">
     <div>
       <h2 class="text-2xl font-serif font-semibold mb-3">{{fr?'À propos du bien':'About this property'}}</h2>
       <p class="whitespace-pre-wrap text-charcoal-700 leading-relaxed">{{description}}</p>
       <MarketplaceListingSpecs :item="item"/>
       <p v-if="item.category==='land'||item.category==='buy'" class="mt-4 text-sm bg-cream-50 p-4 rounded-lg">{{fr?'Faites vérifier les droits de propriété par un professionnel indépendant avant de verser de l’argent.':'Have ownership and legal title independently checked before paying any money.'}}</p>
       <p class="mt-5 text-xs text-charcoal-500">{{fr?'Mise à jour':'Updated'}} : {{item.updated_at?.slice(0,10)}}</p>
     </div>
     <aside class="lg:sticky lg:top-24 border border-cream-200 bg-white rounded-xl p-6 self-start">
       <p class="text-2xl font-bold">{{item.category==='stays'?(fr?'Dès ':'From '):''}}{{money(item.price,locale)}} <small>{{item.category==='stays'?(fr?'/ nuit':'/ night'):item.category==='rent'?(fr?'/ mois':'/ month'):''}}</small></p>
       <p v-if="item.negotiable" class="text-sm mt-1 text-charcoal-500">{{fr?'Prix négociable':'Negotiable price'}}</p>
       <MarketplaceStayBooking v-if="item.category==='stays'" :key="item.id" :listing-id="item.id"/>
       <MarketplaceEnquiryForm v-else :key="'enquiry-'+item.id" :listing-id="item.id"/>
       <button @click="toggle(item)" class="mt-4 w-full px-5 py-3 rounded-lg border border-turquoise-600 text-turquoise-700">{{isSaved(item)?(fr?'Retirer des favoris':'Remove from saved'):(fr?'Enregistrer':'Save property')}}</button>
     </aside>
   </div>
 </section>
</template>
<script setup>
import {Heart} from 'lucide-vue-next'
import {categoryText,money,labelForType} from '~/utils/marketplace'
const route=useRoute(),{locale}=useI18n(),fr=computed(()=>locale.value==='fr')
const {data:item,error}=await useAsyncData(()=> 'marketplace-detail-'+route.params.id,()=> $fetch('/api/marketplace/listing/'+encodeURIComponent(String(route.params.id))))
if(error.value)throw createError({statusCode:error.value.statusCode||503,statusMessage:error.value.statusCode===404?'Listing not found':'Catalogue unavailable'})
const title=computed(()=>fr.value?item.value?.title_fr||item.value?.title:item.value?.title||item.value?.title_fr)
const description=computed(()=>fr.value?item.value?.description_fr||item.value?.description:item.value?.description||item.value?.description_fr)
const {toggle,isSaved}=useMarketplaceSaved()
useSeoMeta({title:()=>title.value+' | Zonaville',description:()=>String(description.value||title.value).slice(0,155),ogImage:()=>item.value?.image?new URL(item.value.image,'https://zonaville.com').href:undefined})
useHead(()=>({link:[{rel:'canonical',href:'https://zonaville.com/'+locale.value+'/marketplace/listing/'+route.params.id},{rel:'alternate',hreflang:'en',href:'https://zonaville.com/en/marketplace/listing/'+route.params.id},{rel:'alternate',hreflang:'fr',href:'https://zonaville.com/fr/marketplace/listing/'+route.params.id}]}))
</script>
