<template>
  <div
    class="flex items-center justify-center transition-all duration-500 shrink-0 glass-turquoise"
    :class="mini ? 'w-6 h-6 rounded-md' : 'w-10 h-10 rounded-xl'"
  >
    <component
      :is="iconComponent"
      :class="[mini ? 'w-3.5 h-3.5' : 'w-5 h-5', 'text-[#0D9488]']"
      stroke-width="2.5"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  Wifi, BedDouble, Car, ShieldCheck, Camera, Home, Utensils, Bath, Tv,
  Shirt, WashingMachine, Coffee, Microwave, Wind, ExternalLink, Droplets, Check
} from 'lucide-vue-next'

const props = defineProps({
  label: { type: String, required: true },
  mini: { type: Boolean, default: false }
})

const iconMapping = [
  { keywords: ['wifi', 'wi-fi', 'internet', 'fibre', 'connectivity'], icon: Wifi },
  { keywords: ['water', 'eau chaude', 'hot water'], icon: Droplets },
  { keywords: ['bed', 'lit', 'king', 'queen', 'double'], icon: BedDouble },
  { keywords: ['parking', 'park', 'stationnement', 'voiture'], icon: Car },
  { keywords: ['security', 'sécurité', 'guard', 'gardien'], icon: ShieldCheck },
  { keywords: ['camera', 'caméra', 'surveillance'], icon: Camera },
  { keywords: ['family', 'famille', 'enfants', 'kids'], icon: Home },
  { keywords: ['kitchen', 'cuisine', 'chef', 'cooking'], icon: Utensils },
  { keywords: ['bath', 'bain', 'shower', 'douche', 'toilet'], icon: Bath },
  { keywords: ['tv', 'netflix', 'smart', 'screen', 'télé'], icon: Tv },
  { keywords: ['iron', 'fer', 'vapeur'], icon: Shirt },
  { keywords: ['laundry', 'linge', 'lavage'], icon: WashingMachine },
  { keywords: ['coffee', 'café', 'nespresso'], icon: Coffee },
  { keywords: ['microwave', 'micro-ondes'], icon: Microwave },
  { keywords: ['ac', 'climatisation', 'air', 'froid'], icon: Wind },
  { keywords: ['balcony', 'balcon', 'terrasse', 'vue'], icon: ExternalLink }
]

const iconComponent = computed(() => {
  const normalized = props.label.toLowerCase()
  const match = iconMapping.find(item => item.keywords.some(k => normalized.includes(k)))
  return match ? match.icon : Check
})
</script>
