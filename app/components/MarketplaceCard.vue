<template>
  <article class="rounded-xl overflow-hidden border border-cream-200 bg-white relative flex flex-col">
    <NuxtLink :to="destination" class="block">
      <div class="aspect-[4/3] bg-cream-100 overflow-hidden">
        <img v-if="item.image" :src="item.image" :alt="title" loading="lazy" decoding="async" class="w-full h-full object-cover" />
        <div v-else class="w-full h-full grid place-items-center text-charcoal-400 text-sm">{{ fr ? 'Photo non disponible' : 'No photo available' }}</div>
      </div>
      <div class="p-4">
        <p class="text-xs text-turquoise-700 font-semibold mb-1">{{ labelForType(item.category,item.property_type,fr) }}</p>
        <h3 class="font-semibold text-lg leading-snug text-charcoal-800">{{ title }}</h3>
        <p class="text-sm text-charcoal-500 mt-1">{{ item.location || [item.neighborhood,item.city].filter(Boolean).join(', ') }}</p>
        <p class="font-bold mt-3 text-charcoal-900">{{ money(item.price,locale) }} <span class="font-normal text-xs text-charcoal-500">{{ item.category === 'stays' ? (fr ? '/ nuit' : '/ night') : item.category === 'rent' ? (fr ? '/ mois' : '/ month') : '' }}</span></p>
        <p class="text-xs text-charcoal-500 mt-2">{{ details }}</p>
      </div>
    </NuxtLink>
    <button type="button" @click="toggle(item)" :aria-label="isSaved(item) ? (fr ? 'Retirer des favoris' : 'Remove from saved') : (fr ? 'Enregistrer' : 'Save property')" :aria-pressed="isSaved(item)" class="absolute right-3 top-3 w-10 h-10 rounded-full bg-white shadow-sm grid place-items-center text-turquoise-700">
      <Heart :size="20" :fill="isSaved(item) ? 'currentColor' : 'none'" />
    </button>
  </article>
</template>
<script setup>
import { Heart } from 'lucide-vue-next'
import { money, listingPath, labelForType } from '~/utils/marketplace'
const props = defineProps({ item: { type:Object, required:true } })
const { locale } = useI18n()
const fr = computed(() => locale.value === 'fr')
const title = computed(() => fr.value ? props.item.title_fr || props.item.title : props.item.title || props.item.title_fr)
const { toggle, isSaved } = useMarketplaceSaved()
const route=useRoute()
const destination=computed(()=>{
  const path=listingPath(props.item,locale.value)
  if(props.item.category!=='stays')return path
  const query=Object.fromEntries(['checkin','checkout','guests'].filter(k=>typeof route.query[k]==='string'&&route.query[k]).map(k=>[k,route.query[k]]))
  return {path,query}
})
const details = computed(() => [props.item.area ? props.item.area + ' m²' : '', props.item.bedrooms != null ? props.item.bedrooms + (fr.value ? ' ch.' : ' beds') : '', props.item.max_guests ? props.item.max_guests + (fr.value ? ' voyageurs' : ' guests') : '', props.item.source === 'guesthouse' ? 'Zonaville Guest House' : ''].filter(Boolean).join(' · '))
</script>
