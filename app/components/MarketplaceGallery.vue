<template>
 <div v-if="images.length" class="mt-5">
  <div class="relative overflow-hidden rounded-xl bg-cream-100 aspect-[16/10] sm:aspect-[16/7]">
   <img :src="images[index]||images[0]" :alt="title+' — '+(index+1)" class="w-full h-full object-cover"/>
   <template v-if="images.length>1"><button type="button" @click="move(-1)" class="absolute left-3 top-1/2 -translate-y-1/2 p-3 bg-white rounded-full" :aria-label="fr?'Photo précédente':'Previous photo'"><ChevronLeft :size="20"/></button><button type="button" @click="move(1)" class="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-white rounded-full" :aria-label="fr?'Photo suivante':'Next photo'"><ChevronRight :size="20"/></button><span class="absolute bottom-3 right-3 bg-white px-3 py-1.5 text-xs rounded-lg">{{index+1}} / {{images.length}}</span></template>
  </div>
  <div v-if="images.length>1" class="flex gap-2 overflow-x-auto mt-2"><button v-for="(url,i) in images" :key="url+i" @click="index=i" :aria-pressed="index===i" type="button" :aria-label="(fr?'Photo ':'Photo ')+(i+1)" class="shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2" :class="index===i?'border-turquoise-600':'border-transparent'"><img :src="url" :alt="title+' — '+(i+1)" loading="lazy" class="w-full h-full object-cover"/></button></div>
 </div>
 <p v-else class="mt-5 bg-cream-50 p-6 rounded-lg text-sm text-charcoal-500">{{fr?'Aucune photo disponible.':'No photos available.'}}</p>
</template>
<script setup>
import {ChevronLeft,ChevronRight} from 'lucide-vue-next'
const props=defineProps({images:{type:Array,default:()=>[]},title:{type:String,default:''}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr'),index=ref(0)
watch(()=>props.images,()=>index.value=0)
function move(n){index.value=(index.value+n+props.images.length)%props.images.length}
</script>
