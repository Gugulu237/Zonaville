<template>
  <header class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-cream-200">
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-[76px] gap-4">
      <NuxtLink :to="'/'+locale" class="shrink-0 flex items-center gap-2" aria-label="Zonaville home">
        <img src="/zonalogo.png" alt="Zonaville" class="w-auto h-12 max-w-[118px] object-contain" />
        <span class="font-serif font-bold text-xl text-charcoal-900">Zonaville</span>
      </NuxtLink>
      <div class="hidden xl:flex items-center gap-6">
        <NuxtLink v-for="cat in categories" :key="cat" :to="'/'+locale+'/marketplace/'+cat" class="text-sm font-medium text-charcoal-700 hover:text-turquoise-700" active-class="text-turquoise-700">{{ categoryText[cat][fr?1:0] }}</NuxtLink>
      </div>
      <div class="hidden xl:flex items-center gap-4">
        <NuxtLink :to="'/'+locale+'/marketplace/saved'" class="text-sm font-medium text-charcoal-700">{{ fr ? 'Favoris' : 'Saved' }}</NuxtLink>
        <NuxtLink :to="'/'+locale+'/marketplace/account'" class="text-sm font-medium text-charcoal-700">{{ fr ? 'Connexion' : 'Sign in' }}</NuxtLink>
        <LanguageToggle :scrolled="true"/>
        <NuxtLink :to="'/'+locale+'/marketplace/new'" class="rounded-lg bg-turquoise-600 px-4 py-3 text-white text-sm font-semibold">{{ fr ? 'Publier un bien' : 'List your property' }}</NuxtLink>
      </div>
      <button class="xl:hidden p-2 text-charcoal-800" @click="open=!open" :aria-expanded="open" aria-label="Menu"><X v-if="open" :size="26"/><Menu v-else :size="26"/></button>
    </nav>
    <div v-if="open" class="xl:hidden bg-white border-t border-cream-200 max-h-[80dvh] overflow-y-auto px-5 py-4 grid gap-1">
      <NuxtLink v-for="cat in categories" :key="cat" :to="'/'+locale+'/marketplace/'+cat" @click="open=false" class="py-3 text-sm font-semibold">{{ categoryText[cat][fr?1:0] }}</NuxtLink>
      <NuxtLink :to="'/'+locale+'/marketplace/saved'" @click="open=false" class="py-3 text-sm">{{ fr ? 'Favoris' : 'Saved properties' }}</NuxtLink>
      <NuxtLink :to="'/'+locale+'/marketplace/account'" @click="open=false" class="py-3 text-sm">{{ fr ? 'Connexion' : 'Sign in' }}</NuxtLink>
      <NuxtLink :to="'/'+locale+'/marketplace/new'" @click="open=false" class="bg-turquoise-600 rounded-lg text-white py-3 px-4 text-sm font-semibold">{{ fr ? 'Publier un bien' : 'List your property' }}</NuxtLink>
      <NuxtLink :to="'/'+locale+'/apartments'" @click="open=false" class="py-3 text-sm">Zonaville Guest House</NuxtLink>
      <NuxtLink :to="'/'+locale+'/portal'" @click="open=false" class="py-3 text-sm">{{ fr ? 'Portail immobilier' : 'Property portal' }}</NuxtLink>
      <LanguageToggle :scrolled="true" @switched="open=false"/>
    </div>
  </header>
</template>
<script setup>
import {Menu,X} from 'lucide-vue-next'
import {categories,categoryText} from '~/utils/marketplace'
const {locale} = useI18n()
const fr = computed(()=>locale.value==='fr')
const open = ref(false)
const route = useRoute()
watch(()=>route.fullPath,()=>{open.value=false})
</script>
