<template>
  <div class="border border-cream-200 bg-white rounded-2xl p-5 sm:p-6 shadow-sm">
    <template v-if="linkedListing">
      <h2 class="text-xl font-semibold">{{fr?'Réserver ce logement':'Book this stay'}}</h2>
      <MarketplaceStayBooking :key="linkedListing" :listing-id="linkedListing"/>
    </template>
    <template v-else>
    <div class="flex flex-wrap items-baseline gap-2">
      <span class="text-3xl font-bold text-charcoal-900">{{money(apartment.price_per_night,locale)}}</span>
      <span class="text-sm text-charcoal-500">/ {{fr?'nuit':'night'}}</span>
    </div>
    <p class="mt-1 text-sm text-charcoal-500">{{fr?'Tarif indicatif à partir de':'Starting nightly rate'}}</p>
    <form @submit.prevent="request" class="mt-5 space-y-4">
      <div class="grid grid-cols-2 gap-3">
        <label class="booking-field">{{fr?'Arrivée':'Check-in'}}<input v-model="form.checkin" type="date" :min="today" required /></label>
        <label class="booking-field">{{fr?'Départ':'Check-out'}}<input v-model="form.checkout" type="date" :min="nextDate(form.checkin)||nextDate(today)" required /></label>
      </div>
      <label class="booking-field">{{fr?'Voyageurs':'Guests'}}<input v-model.number="form.guests" type="number" min="1" :max="maxGuests" step="1" required /></label>
      <div v-if="estimate && valid" class="border-t border-cream-200 pt-4 space-y-2 text-sm">
        <div class="flex justify-between gap-4"><span>{{estimate.nights}} {{fr?'nuit(s)':'night(s)'}} × {{money(estimate.nightly,locale)}}</span><span>{{money(estimate.subtotal,locale)}}</span></div>
        <div class="flex justify-between gap-4 font-bold text-base"><span>{{fr?'Sous-total estimé':'Estimated subtotal'}}</span><span>{{money(estimate.total,locale)}}</span></div>
      </div>
      <p class="text-xs leading-relaxed text-charcoal-500">{{fr?'La disponibilité, le tarif définitif et les éventuels frais seront confirmés par Zonaville Guest House. Aucun paiement ne sera prélevé.':'Availability, final rates and any applicable fees must be confirmed by Zonaville Guest House. No payment will be collected.'}}</p>
      <button class="w-full py-3 bg-turquoise-600 hover:bg-turquoise-700 text-white rounded-lg font-semibold" type="submit">{{fr?'Demander une réservation':'Request a booking'}}</button>
      <p v-if="error" role="alert" class="text-sm text-red-700">{{error}}</p>
    </form>
    </template>
    <a v-if="apartment.airbnb_link" :href="apartment.airbnb_link" target="_blank" rel="noopener noreferrer" class="block text-center w-full mt-3 border border-cream-200 text-charcoal-800 py-3 rounded-lg font-medium">{{fr?'Voir sur Airbnb':'Book on Airbnb'}}</a>
    <BookingModal :is-open="showBooking" :preselected-apartment="apartment.id" :apartment-name="title" :initial-checkin="form.checkin" :initial-checkout="form.checkout" :initial-guests="Number(form.guests)" :max-guests="maxGuests" @close="showBooking=false"/>
  </div>
</template>
<script setup>
import {money} from '~/utils/marketplace'
import {cameroonToday,nextDate,stayPreferences,stayEstimate,validStay} from '~/utils/stayDates.mjs'
const props=defineProps({apartment:{type:Object,required:true},title:{type:String,required:true}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr')
const route=useRoute()
const {enabled,getClient}=useMarketplaceBooking()
const mode=useRuntimeConfig().public.bachsMode
const linkedListing=ref('')
onMounted(async()=>{
  if(!enabled||!['sandbox','production'].includes(mode))return
  const {data}=await getClient().from('marketplace_payment_listings').select('listing_id')
    .eq('guesthouse_apartment_id',String(props.apartment.id)).eq('gateway','bachs_'+mode).maybeSingle()
  linkedListing.value=data?.listing_id||''
})
const today=cameroonToday()
const maxGuests=computed(()=>Number(props.apartment.max_guests)>0?Number(props.apartment.max_guests):200)
const form=reactive(stayPreferences(route.query,maxGuests.value))
const estimate=computed(()=>stayEstimate(form.checkin,form.checkout,props.apartment.price_per_night))
const valid=computed(()=>validStay(form.checkin,form.checkout,form.guests,{today,maxGuests:maxGuests.value}))
const showBooking=ref(false),error=ref('')
watch(()=>form.checkin,()=>{if(form.checkout&&form.checkout<=form.checkin)form.checkout=''})
watch(()=>route.fullPath,()=>Object.assign(form,stayPreferences(route.query,maxGuests.value)))
watch(form,()=>{error.value=''},{deep:true})
function request(){if(!valid.value){error.value=fr.value?'Vérifiez les dates et le nombre de voyageurs.':'Check the dates and number of guests.';return}showBooking.value=true}
</script>
<style scoped>.booking-field{@apply block text-sm font-medium text-charcoal-700;}.booking-field input{@apply block w-full min-w-0 mt-1.5 border border-cream-200 rounded-lg p-3 text-sm bg-white;}</style>
