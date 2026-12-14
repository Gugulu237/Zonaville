<template>
 <div class="grid sm:grid-cols-2 gap-4">
   <label class="extra-field">{{fr?'Département':'Division'}}<input v-model.trim="draft.division" maxlength="120"/></label>
   <label class="extra-field">{{fr?'Arrondissement':'Subdivision'}}<input v-model.trim="draft.subdivision" maxlength="120"/></label>
   <label class="extra-field sm:col-span-2">{{fr?'Repère public à proximité (facultatif)':'Nearby public landmark (optional)'}}<input v-model.trim="draft.landmark" maxlength="200" :placeholder="fr?'Ex. près du marché':'e.g. near the market'"/></label>
   <template v-if="draft.category!=='land'">
     <label class="extra-field">{{fr?'Salles de bain':'Bathrooms'}}<input v-model.number="draft.bathrooms" type="number" min="0" max="200" step="1"/></label>
     <label class="extra-field">{{fr?'Ameublement':'Furnishing'}}<select v-model="draft.furnished"><option value="">{{fr?'Non précisé':'Unspecified'}}</option><option value="furnished">{{fr?'Meublé':'Furnished'}}</option><option value="unfurnished">{{fr?'Non meublé':'Unfurnished'}}</option><option value="partial">{{fr?'Partiellement meublé':'Partly furnished'}}</option></select></label>
   </template>
   <template v-if="draft.category==='rent'">
     <label class="extra-field">{{fr?'Caution (FCFA)':'Security deposit (FCFA)'}}<input v-model.number="draft.deposit" type="number" min="0" max="1000000000000" step="1"/></label>
     <label class="extra-field">{{fr?'Frais d’agence (FCFA)':'Agency fee (FCFA)'}}<input v-model.number="draft.agency_fee" type="number" min="0" max="1000000000000" step="1"/></label>
     <label class="extra-field sm:col-span-2">{{fr?'Conditions locatives':'Rental conditions'}}<textarea v-model.trim="draft.rental_terms" maxlength="2000" rows="3"/></label>
   </template>
   <template v-if="draft.category==='land'">
     <label class="extra-field">{{fr?'Documents de propriété (déclarés)':'Ownership documents (declared)'}}<select v-model="draft.ownership_documents"><option value="">{{fr?'Non précisé':'Unspecified'}}</option><option value="available">{{fr?'Déclarés disponibles':'Declared available'}}</option><option value="unavailable">{{fr?'Non disponibles':'Unavailable'}}</option></select></label>
     <label class="extra-field">{{fr?'Dimensions et limites':'Plot dimensions and boundaries'}}<input v-model.trim="draft.plot_dimensions" maxlength="300"/></label>
     <label class="extra-field">{{fr?'Accès routier':'Road access'}}<input v-model.trim="draft.road_access" maxlength="300"/></label>
     <label class="extra-field">{{fr?'Électricité':'Electricity'}}<input v-model.trim="draft.electricity" maxlength="300"/></label>
     <label class="extra-field">{{fr?'Eau':'Water'}}<input v-model.trim="draft.water" maxlength="300"/></label>
     <label class="extra-field">{{fr?'Topographie':'Topography'}}<input v-model.trim="draft.topography" maxlength="300"/></label>
     <label class="extra-field sm:col-span-2">{{fr?'Infrastructures à proximité':'Nearby infrastructure'}}<textarea v-model.trim="draft.nearby_infrastructure" rows="2" maxlength="1000"/></label>
   </template>
   <label v-if="draft.category!=='stays'" class="flex gap-2 items-center text-sm sm:col-span-2"><input v-model="draft.negotiable" type="checkbox"/>{{fr?'Prix négociable':'Price negotiable'}}</label>
   <p class="text-xs text-charcoal-500 sm:col-span-2">{{fr?'Ces informations seront publiques après validation. N’indiquez pas l’adresse exacte d’un logement occupé ou des données personnelles.':'These fields will be public after moderation. Do not enter exact addresses of occupied homes or private personal data.'}}</p>
 </div>
</template>
<script setup>
defineProps({draft:{type:Object,required:true}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr')
</script>
<style scoped>.extra-field{@apply block text-sm font-medium text-charcoal-700;}.extra-field input,.extra-field select,.extra-field textarea{@apply block w-full mt-1.5 rounded-lg border border-cream-200 px-3 py-3 bg-white text-sm;}</style>
