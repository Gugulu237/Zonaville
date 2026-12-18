<template>
  <section v-if="apt" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16">
    <nav aria-label="Breadcrumb" class="text-sm text-charcoal-500 flex flex-wrap items-center gap-2">
      <NuxtLink :to="'/'+locale" class="hover:text-turquoise-700">{{fr?'Accueil':'Home'}}</NuxtLink><span aria-hidden="true">/</span>
      <NuxtLink :to="'/'+locale+'/marketplace/stays'" class="hover:text-turquoise-700">{{fr?'Séjours':'Stays'}}</NuxtLink><span aria-hidden="true">/</span><span class="text-charcoal-700">{{name}}</span>
    </nav>
    <div class="flex items-start justify-between gap-4 mt-5 mb-6">
      <div><p class="text-xs font-semibold text-turquoise-700 mb-2">Zonaville Guest House</p><h1 class="font-serif text-3xl sm:text-4xl font-bold text-charcoal-900">{{name}}</h1><p class="text-charcoal-500 mt-2">{{apt.location}}</p></div>
      <button type="button" @click="toggle(saveItem)" :aria-pressed="isSaved(saveItem)" :aria-label="fr?'Favoris':'Save property'" class="rounded-full border border-cream-200 bg-white p-3 text-turquoise-700 shrink-0"><Heart :size="22" :fill="isSaved(saveItem)?'currentColor':'none'"/></button>
    </div>
    <div v-if="images.length" class="grid grid-cols-1 sm:grid-cols-4 sm:grid-rows-2 gap-2 rounded-2xl overflow-hidden">
      <button type="button" class="sm:col-span-2 sm:row-span-2 relative overflow-hidden aspect-[4/3] sm:aspect-auto sm:min-h-[340px]" @click="openGallery(0)"><img :src="images[0]" :alt="name" class="w-full h-full object-cover"/><span class="absolute bottom-3 right-3 bg-white rounded-lg text-xs font-semibold px-3 py-2">{{fr?'Voir les photos':'View photos'}} ({{images.length}})</span></button>
      <button v-for="(img,i) in images.slice(1,5)" :key="img+i" class="hidden sm:block overflow-hidden min-h-[166px] relative" type="button" @click="openGallery(i+1)"><img :src="img" :alt="name+' — '+(fr?'photo ':'photo ')+(i+2)" class="absolute inset-0 w-full h-full object-cover" loading="lazy"/></button>
    </div>
    <div class="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-7 lg:gap-12 mt-8">
      <div>
        <div class="pb-6 border-b border-cream-200"><h2 class="font-serif text-2xl font-bold">{{fr?'Votre hébergement':'Your accommodation'}}</h2><p class="mt-3 text-charcoal-600">{{[fr?apt.guests_label_fr||apt.guests_label:apt.guests_label,fr?apt.bedrooms_label_fr||apt.bedrooms_label:apt.bedrooms_label].filter(Boolean).join(' · ')}}</p><div v-if="apt.specs?.length" class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4"><div v-for="(spec,i) in apt.specs" :key="i" class="border border-cream-200 rounded-xl p-3 bg-white"><p class="font-bold text-xl">{{spec.count}}</p><p class="text-sm text-charcoal-500">{{fr?spec.label_fr||spec.label:spec.label}}</p></div></div></div>
        <div class="py-6 border-b border-cream-200"><h2 class="font-serif text-2xl font-bold">{{fr?'À propos de ce logement':'About this accommodation'}}</h2><p class="mt-4 text-charcoal-700 whitespace-pre-line leading-relaxed">{{description}}</p></div>
        <div v-if="amenities.length" class="py-6 border-b border-cream-200"><h2 class="font-serif text-2xl font-bold">{{fr?'Équipements':'Amenities'}}</h2><ul class="grid sm:grid-cols-2 gap-3 mt-4"><li v-for="(amenity,i) in amenities" :key="i" class="flex items-center gap-3"><AmenityIcon :label="amenity"/><span class="text-sm text-charcoal-700">{{amenity}}</span></li></ul></div>
        <div v-if="access" class="py-6 border-b border-cream-200"><h2 class="font-serif text-2xl font-bold">{{fr?'Accès des invités':'Guest access'}}</h2><p class="mt-4 whitespace-pre-line text-charcoal-700 leading-relaxed">{{access}}</p></div>
        <div class="py-6"><h2 class="font-serif text-2xl font-bold">{{fr?'Localisation':'Location'}}</h2><p class="text-charcoal-600 mt-3">{{apt.location}}</p><NuxtLink :to="'/'+locale+'/contact'" class="inline-block mt-3 text-turquoise-700 text-sm font-semibold">{{fr?'Contacter Zonaville pour les indications':'Contact Zonaville for directions'}}</NuxtLink></div>
      </div>
      <aside class="lg:sticky lg:top-24 self-start"><GuesthouseBookingCard :key="apt.id" :apartment="apt" :title="name"/></aside>
    </div>
    <Teleport to="body">
      <div v-if="galleryIndex>=0" class="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 sm:p-10" role="dialog" aria-modal="true" :aria-label="fr?'Galerie de photos':'Photo gallery'" @click.self="closeGallery" @keydown.esc="closeGallery">
        <button ref="closeButton" type="button" @click="closeGallery" class="absolute top-4 right-4 bg-white text-charcoal-900 rounded-full p-3" :aria-label="fr?'Fermer':'Close'"><X :size="22"/></button>
        <img :src="images[galleryIndex]" :alt="name" class="max-h-[75vh] max-w-full object-contain"/>
        <div class="absolute bottom-4 flex items-center gap-5 text-white"><button type="button" @click="move(-1)" class="p-3 rounded-full border border-white/50" :aria-label="fr?'Précédente':'Previous photo'"><ChevronLeft :size="20"/></button><span>{{galleryIndex+1}} / {{images.length}}</span><button type="button" @click="move(1)" class="p-3 rounded-full border border-white/50" :aria-label="fr?'Suivante':'Next photo'"><ChevronRight :size="20"/></button></div>
      </div>
    </Teleport>
  </section>
</template>
<script setup>
import {Heart,X,ChevronLeft,ChevronRight} from 'lucide-vue-next'
const route=useRoute(),{locale}=useI18n(),fr=computed(()=>locale.value==='fr')
const {data:apt,error}=await useApartment(route.params.id)
if(error.value)throw createError({statusCode:error.value.statusCode||503,statusMessage:'Accommodation unavailable'})
if(!apt.value)throw createError({statusCode:404,statusMessage:'Accommodation not found'})
const name=computed(()=>fr.value?apt.value.name_fr||apt.value.name:apt.value.name||apt.value.name_fr)
const description=computed(()=>fr.value?apt.value.description_fr||apt.value.description:apt.value.description||apt.value.description_fr)
const access=computed(()=>fr.value?apt.value.access_fr||apt.value.access:apt.value.access||apt.value.access_fr)
const amenities=computed(()=> (fr.value?apt.value.amenities_fr||apt.value.amenities:apt.value.amenities)||[])
const images=computed(()=>[...new Set([apt.value.image,...(apt.value.images||[])].filter(Boolean))])
const {toggle,isSaved}=useMarketplaceSaved()
const saveItem=computed(()=>({id:apt.value.id,source:'guesthouse'}))
const galleryIndex=ref(-1),closeButton=ref(null)
let previousFocus=null
function openGallery(i){previousFocus=document.activeElement;galleryIndex.value=i;nextTick(()=>closeButton.value?.focus())}
function closeGallery(){galleryIndex.value=-1;nextTick(()=>previousFocus?.focus())}
function move(delta){galleryIndex.value=(galleryIndex.value+delta+images.value.length)%images.value.length}
useSeoMeta({title:()=>name.value+' | Zonaville Guest House',description:()=>String(description.value||name.value).slice(0,155),ogImage:()=>apt.value.image?new URL(apt.value.image,'https://zonaville.com').href:undefined})
useHead(()=>({link:[{rel:'canonical',href:'https://zonaville.com/'+locale.value+'/apartments/'+encodeURIComponent(String(route.params.id))},{rel:'alternate',hreflang:'en',href:'https://zonaville.com/en/apartments/'+encodeURIComponent(String(route.params.id))},{rel:'alternate',hreflang:'fr',href:'https://zonaville.com/fr/apartments/'+encodeURIComponent(String(route.params.id))}]}))
</script>
