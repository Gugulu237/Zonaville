<template>
  <div class="mt-4">
    <div v-if="!enabled" class="text-sm leading-relaxed text-charcoal-500">{{fr?'La réservation en ligne de cette annonce n’est pas encore activée.':'Online reservations for this listing are not enabled yet.'}}</div>
    <template v-else>
      <p v-if="loading" class="text-sm">{{fr?'Chargement des hébergements…':'Loading accommodation units…'}}</p>
      <p v-else-if="loadError" class="text-sm text-red-700" role="alert">{{fr?'Impossible de charger les hébergements.':'Could not load accommodation units.'}}</p>
      <p v-else-if="!units.length" class="text-sm text-charcoal-500">{{fr?'Aucune unité n’est ouverte à la réservation.':'No accommodation units are open for booking.'}}</p>
      <form v-else @submit.prevent="getQuote" class="space-y-4">
        <label class="stay-field">{{fr?'Hébergement':'Accommodation unit'}}<select v-model="form.unit" required><option v-for="u in units" :key="u.id" :value="u.id">{{u.name}} — {{money(u.nightly_rate,locale)}} / {{fr?'nuit':'night'}}</option></select></label>
        <div class="grid grid-cols-2 gap-3">
          <label class="stay-field">{{fr?'Arrivée':'Check-in'}}<input v-model="form.checkin" type="date" :min="today" required/></label>
          <label class="stay-field">{{fr?'Départ':'Check-out'}}<input v-model="form.checkout" type="date" :min="nextDate(form.checkin)||nextDate(today)" required/></label>
        </div>
        <label class="stay-field">{{fr?'Voyageurs':'Guests'}}<input v-model.number="form.guests" type="number" min="1" :max="unit?.max_guests||200" step="1" required/></label>
        <p v-if="unit" class="text-xs text-charcoal-500">{{fr?'Séjour':'Stay'}} : {{unit.min_nights}}–{{unit.max_nights}} {{fr?'nuits':'nights'}}</p>
        <div v-if="estimate && valid" class="space-y-2 text-sm border-t border-cream-200 pt-4">
          <div class="flex justify-between gap-3"><span>{{estimate.nights}} {{fr?'nuit(s)':'night(s)'}} × {{money(estimate.nightly,locale)}}</span><span>{{money(estimate.subtotal,locale)}}</span></div>
          <div class="flex justify-between gap-3"><span>{{fr?'Ménage':'Cleaning fee'}}</span><span>{{money(estimate.cleaning,locale)}}</span></div>
          <div class="flex justify-between font-semibold gap-3"><span>{{quote?(fr?'Total du devis':'Quoted total'):(fr?'Total estimé':'Estimated total')}}</span><span>{{money(quote?quote.total:estimate.total,locale)}}</span></div>
        </div>
        <p v-if="quote" class="text-xs text-turquoise-700">{{fr?'Aucun conflit détecté au moment du devis. Les dates ne sont pas bloquées avant confirmation par l’hôte.':'No conflict found at quote time. Dates are not held until the host confirms.'}}</p>
        <p v-else class="text-xs text-charcoal-500">{{fr?'Connectez-vous pour vérifier la disponibilité. Aucun paiement en ligne à cette étape.':'Sign in to check availability. No online payment at this stage.'}}</p>
        <p v-if="depositEnabled" class="text-xs leading-relaxed text-charcoal-700">{{fr?'L’hôte fixe l’acompte en acceptant votre demande. Vérifiez le montant et payez depuis votre compte.':'The host sets the deposit when accepting your request. Review and pay it from your account.'}}</p>
        <button v-if="!quote" :disabled="busy" type="submit" class="w-full bg-turquoise-600 rounded-lg py-3 px-4 text-white font-semibold disabled:opacity-50">{{busy?(fr?'Vérification…':'Checking…'):(fr?'Vérifier la disponibilité':'Check availability')}}</button>
        <button v-else type="button" :disabled="busy" @click="sendRequest" class="w-full bg-turquoise-600 rounded-lg py-3 px-4 text-white font-semibold disabled:opacity-50">{{fr?'Envoyer la demande':'Send booking request'}}</button>
        <p v-if="notice" role="status" class="text-sm text-charcoal-700">{{notice}}</p>
        <NuxtLink v-if="needsSignIn" :to="{path:'/'+locale+'/marketplace/account',query:{stay:route.path,...form}}" class="block text-sm text-turquoise-700 underline">{{fr?'Connexion / inscription':'Sign in / register'}}</NuxtLink>
        <NuxtLink v-if="requested" :to="'/'+locale+'/marketplace/account'" class="block text-sm text-turquoise-700 underline">{{fr?'Voir mes réservations':'View my reservations'}}</NuxtLink>
      </form>
    </template>
  </div>
</template>
<script setup>
import {money} from '~/utils/marketplace'
import {cameroonToday,nextDate,validStay,stayEstimate,stayPreferences} from '~/utils/stayDates.mjs'
const props=defineProps({listingId:{type:String,required:true}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr')
const route=useRoute(),{enabled,getClient}=useMarketplaceBooking()
const mode=useRuntimeConfig().public.bachsMode
const depositEnabled=ref(false)
const today=cameroonToday(),units=ref([]),loading=ref(enabled),loadError=ref(false),busy=ref(false)
const form=reactive({unit:'',...stayPreferences(route.query)})
const unit=computed(()=>units.value.find(u=>u.id===form.unit))
const valid=computed(()=>!!unit.value&&validStay(form.checkin,form.checkout,form.guests,{today,minNights:unit.value.min_nights,maxNights:unit.value.max_nights,maxGuests:unit.value.max_guests}))
const quote=ref(null),notice=ref(''),needsSignIn=ref(false),requested=ref(false)
const estimate=computed(()=>unit.value?stayEstimate(form.checkin,form.checkout,quote.value?.nightly_rate??unit.value.nightly_rate,quote.value?.cleaning_fee??unit.value.cleaning_fee):null)
const snapshot=()=>JSON.stringify(form)
let version=0
watch(form,()=>{version++;quote.value=null;notice.value='';needsSignIn.value=false;requested.value=false},{deep:true,flush:'sync'})
watch(()=>form.checkin,()=>{if(form.checkout&&form.checkout<=form.checkin)form.checkout=''})
onMounted(async()=>{
 if(!enabled)return
 if(['sandbox','production'].includes(mode)){
   getClient().from('marketplace_payment_listings').select('listing_id').eq('gateway','bachs_'+mode).eq('listing_id',props.listingId).maybeSingle()
     .then(({data})=>{depositEnabled.value=!!data})
 }
 try{units.value=await $fetch('/api/marketplace/stay-units/'+encodeURIComponent(props.listingId));form.unit=units.value.find(u=>u.id===route.query.unit)?.id||units.value[0]?.id||''}
 catch{loadError.value=true}finally{loading.value=false}
})
function invalidNotice(){return fr.value?'Vérifiez vos dates et le nombre de voyageurs.':'Check the dates and guest count.'}
async function getQuote(){
 if(!valid.value){notice.value=invalidNotice();return}
 busy.value=true;notice.value='';quote.value=null;requested.value=false
 const v=version, payload={p_unit:form.unit,p_start:form.checkin,p_end:form.checkout,p_guests:Number(form.guests)}
 try{
   const c=getClient(),{data:{user},error:authError}=await c.auth.getUser()
   if(v!==version)return
   if(authError||!user){needsSignIn.value=true;notice.value=fr.value?'Connectez-vous pour vérifier les dates.':'Sign in to check these dates.';return}
   const {data,error}=await c.rpc('marketplace_stay_quote',payload).maybeSingle()
   if(v!==version)return
   if(error)throw error
   if(!data){notice.value=fr.value?'Aucune disponibilité pour cette demande.':'No available quote for this request.';return}
   quote.value={...data,snapshot:snapshot()};needsSignIn.value=false
 }catch{if(v===version)notice.value=fr.value?'Impossible de vérifier la disponibilité.':'Unable to check availability.'}
 finally{busy.value=false}
}
async function sendRequest(){
 if(!quote.value||quote.value.snapshot!==snapshot()||!valid.value){notice.value=invalidNotice();return}
 busy.value=true;notice.value=''
 const v=version
 const payload={unit_id:form.unit,check_in:form.checkin,check_out:form.checkout,guests:Number(form.guests),status:'requested',quoted_total:Number(quote.value.total)}
 try{
   const {error}=await getClient().from('marketplace_stay_bookings').insert(payload)
   if(error)throw error
   quote.value=null
   notice.value=fr.value?'Demande enregistrée. Attendez la confirmation de l’hôte.':'Request recorded. Await the host’s confirmation.'
   requested.value=true
 }catch(e){quote.value=null;notice.value=e?.code==='23505'?(fr.value?'Une demande identique existe déjà.':'An identical pending request already exists.'):(fr.value?'La demande n’a pas été enregistrée. Vérifiez à nouveau les dates et le tarif.':'The request was not recorded. Check the dates and rates again.')}
 finally{busy.value=false}
}
</script>
<style scoped>.stay-field{@apply block text-sm font-medium text-charcoal-700;}.stay-field input,.stay-field select{@apply block w-full min-w-0 mt-1.5 rounded-lg border border-cream-200 px-3 py-3 text-sm bg-white;}</style>
