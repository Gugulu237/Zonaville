<template>
  <div
    class="group bg-white rounded-card shadow-md transition-all duration-700 overflow-hidden relative border border-cream-100"
    :class="[
      isExpanded ? 'shadow-2xl ring-2 ring-turquoise-500/20' : !disableHover ? 'hover:shadow-xl hover:scale-[1.02]' : ''
    ]"
  >
    <!-- Image Header -->
    <div class="relative overflow-hidden h-56 sm:h-64 cursor-pointer" @click="isExpanded = !isExpanded">
      <img
        :src="apartment.image"
        :alt="`${apartment.name} - appartement meuble a yaounde`"
        class="w-full h-full object-cover transition-transform duration-1000"
        :class="{ 'scale-110': isExpanded }"
        loading="lazy"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
      <div class="absolute top-4 left-4">
        <div class="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all duration-500"
          :class="{ 'rotate-180 bg-turquoise-500': isExpanded }">
          <ChevronDown class="w-5 h-5" />
        </div>
      </div>
      <div class="absolute top-4 right-4 bg-turquoise-500 text-cream-50 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider shadow-lg">
        {{ apartment.price }}
      </div>
      <div class="absolute bottom-4 left-4 flex items-center gap-2">
        <MapPin class="w-4 h-4 text-turquoise-400" />
        <span class="text-cream-50 text-xs font-semibold tracking-wide">{{ apartment.location }}</span>
      </div>
    </div>

    <!-- Content -->
    <div class="p-6 transition-all duration-700">
      <h3 class="font-serif text-xl font-semibold text-charcoal-800 leading-tight mb-2">{{ apartment.name }}</h3>
      <div class="flex items-center gap-4 text-charcoal-400 text-[10px] font-bold uppercase tracking-widest mb-4">
        <span class="flex items-center gap-1.5"><Users class="w-3 h-3 text-turquoise-500" /> {{ apartment.guests }}</span>
        <span class="flex items-center gap-1.5"><BedDouble class="w-3 h-3 text-turquoise-500" /> {{ apartment.bedrooms }}</span>
      </div>

      <div class="overflow-hidden transition-all duration-700 ease-in-out" :style="{ maxHeight: isExpanded ? '1000px' : '65px' }">
        <p class="text-charcoal-500 text-sm leading-relaxed mb-6" :class="{ 'line-clamp-3': !isExpanded }">
          {{ apartment.description }}
        </p>
        <div v-show="isExpanded" class="space-y-6 pt-2 pb-6">
          <div class="flex items-center gap-2 mb-4">
            <span class="h-px flex-1 bg-cream-200"></span>
            <span class="text-[9px] font-black uppercase tracking-[0.2em] text-charcoal-300">Preview Gallery</span>
            <span class="h-px flex-1 bg-cream-200"></span>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <div v-for="(img, idx) in apartment.images" :key="idx" class="aspect-square rounded-xl overflow-hidden bg-cream-50 border border-cream-100 group/img">
              <img :src="img" class="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div v-for="amenity in apartment.amenities.slice(0, 6)" :key="amenity"
              class="flex items-center gap-3 p-2.5 bg-cream-50/50 rounded-xl border border-cream-100/50 transition-all hover:bg-white hover:border-turquoise-100 shadow-sm">
              <AmenityIcon :label="amenity" mini />
              <span class="text-[10px] font-bold text-charcoal-500 capitalize leading-tight">{{ amenity }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-3 mt-2">
        <NuxtLink
          :to="detailLink"
          class="flex-1 text-center bg-[#0D9488] text-white py-3 rounded-full text-[10px] font-black tracking-[0.2em] uppercase hover:bg-teal-700 transition-all duration-500 shadow-lg shadow-teal-900/20"
        >
          {{ locale === 'fr' ? "Suite de l'offre" : 'View Full Details' }}
        </NuxtLink>
        <button
          @click="isExpanded = !isExpanded"
          class="w-12 h-12 rounded-full border border-cream-200 flex items-center justify-center text-charcoal-400 hover:border-turquoise-400 hover:text-turquoise-500 transition-all duration-300"
        >
          <ChevronDown class="w-5 h-5 transition-transform duration-500" :class="{ 'rotate-180': isExpanded }" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ChevronDown, MapPin, Users, BedDouble } from 'lucide-vue-next'

const { locale } = useI18n()

const props = defineProps({
  apartment: { type: Object, required: true },
  apartmentKey: { type: String, required: true },
  disableHover: { type: Boolean, default: false }
})

const isExpanded = ref(false)
const detailLink = computed(() => `/${locale.value}/apartments/${props.apartmentKey}`)
</script>
