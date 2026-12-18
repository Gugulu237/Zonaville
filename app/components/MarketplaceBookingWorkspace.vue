<template>
 <div v-if="enabled" class="mt-9 space-y-8">
   <section class="border border-cream-200 rounded-xl bg-white p-5">
     <div class="flex flex-wrap items-center justify-between gap-2">
       <h2 class="text-2xl font-semibold">{{fr?'Mes réservations':'My reservations'}}</h2>
       <button type="button" :disabled="loading" @click="load" class="text-sm font-semibold text-turquoise-700">{{fr?'Actualiser':'Refresh'}}</button>
     </div>
     <p v-if="guestBookings.some(b=>b.status==='requested')" class="text-sm text-charcoal-500 mt-2">{{fr?'Les demandes en attente ne garantissent pas la disponibilité.':'Pending requests do not guarantee availability.'}}</p>
     <p v-if="loading" class="text-sm mt-4">{{fr?'Chargement…':'Loading…'}}</p>
     <p v-else-if="!guestBookings.length" class="text-sm mt-4 text-charcoal-500">{{fr?'Aucune réservation.':'No reservations yet.'}}</p>
     <div v-for="b in guestBookings" :key="b.id" class="border-t border-cream-200 py-4 mt-3">
       <p class="font-semibold">{{b.marketplace_listings?.title||b.id.slice(0,8)}} — {{b.deposit_amount?(fr?'Acceptée':'Accepted'):state(b.status)}}</p>
       <p class="text-sm mt-1">{{dateRange(b)}} · {{money(b.quoted_total,locale)}}</p>
       <details class="text-xs text-charcoal-500 mt-1 break-all">
         <summary class="cursor-pointer">{{fr?'Référence':'Reference'}} · {{b.id.slice(0,8).toUpperCase()}}</summary>
         {{b.id}}
       </details>
       <MarketplaceDeposit v-if="b.deposit_amount" :booking="b" @refresh="load"/>
       <button v-if="b.status==='requested'" type="button" :disabled="busy" @click="transition(b,'cancelled')" class="mt-2 border rounded-lg px-3 py-2 text-sm">{{fr?'Annuler la demande':'Cancel request'}}</button>
     </div>
   </section>
   <section v-if="stays.length" class="border border-cream-200 rounded-xl bg-white p-5">
     <h2 class="text-2xl font-semibold">{{fr?'Gestion des hébergements':'Manage accommodation units'}}</h2>
     <p class="mt-2 text-sm text-charcoal-500">{{fr?'Une unité représente un logement réservable séparément.':'Each unit is an independently reservable room or apartment.'}}</p>
     <form class="mt-5 space-y-4" @submit.prevent="saveUnit">
       <label class="host-field">{{fr?'Annonce':'Listing'}}<select v-model="unitForm.listing_id" :disabled="!!editId" required><option value="">{{fr?'Choisir une annonce':'Choose a listing'}}</option><option v-for="l in stays" :key="l.id" :value="l.id">{{l.title}}</option></select></label>
       <label class="host-field">{{fr?'Nom de l’unité':'Unit name'}}<input v-model.trim="unitForm.name" required minlength="2" maxlength="120"/></label>
       <div class="grid sm:grid-cols-2 gap-4">
         <label class="host-field">{{fr?'Prix / nuit (FCFA)':'Nightly rate (FCFA)'}}<input v-model.number="unitForm.nightly_rate" type="number" min="1" max="1000000000" step="1" required/></label>
         <label class="host-field">{{fr?'Frais de ménage (FCFA)':'Cleaning fee (FCFA)'}}<input v-model.number="unitForm.cleaning_fee" type="number" min="0" max="1000000000" step="1" required/></label>
         <label class="host-field">{{fr?'Voyageurs max.':'Max guests'}}<input v-model.number="unitForm.max_guests" type="number" min="1" max="200" required/></label>
         <label class="host-field">{{fr?'Nuits min.':'Min nights'}}<input v-model.number="unitForm.min_nights" type="number" min="1" max="365" required/></label>
         <label class="host-field">{{fr?'Nuits max.':'Max nights'}}<input v-model.number="unitForm.max_nights" type="number" :min="unitForm.min_nights" max="365" required/></label>
         <label class="flex items-center gap-2 text-sm"><input v-model="unitForm.active" type="checkbox"/>{{fr?'Ouverte aux demandes':'Open for requests'}}</label>
       </div>
       <button :disabled="busy" class="bg-turquoise-600 text-white rounded-lg px-5 py-3 font-semibold">{{editId?(fr?'Enregistrer':'Save unit'):(fr?'Ajouter une unité':'Add unit')}}</button>
       <button v-if="editId" @click="resetUnit" type="button" class="text-sm ml-3">{{fr?'Annuler':'Cancel'}}</button>
     </form>
     <div v-for="u in units" :key="u.id" class="mt-4 border-t border-cream-200 pt-3 flex items-center justify-between gap-3">
       <div><p class="font-semibold">{{u.name}}</p><p class="text-sm text-charcoal-500">{{money(u.nightly_rate,locale)}} / {{fr?'nuit':'night'}} · {{u.active?(fr?'Active':'Active'):(fr?'Inactive':'Inactive')}}</p></div>
       <button @click="editUnit(u)" type="button" class="text-sm text-turquoise-700 font-semibold">{{fr?'Modifier':'Edit'}}</button>
     </div>
   </section>
   <section v-if="units.length" class="border border-cream-200 rounded-xl bg-white p-5">
     <h2 class="text-2xl font-semibold">{{fr?'Disponibilité et demandes':'Availability and booking requests'}}</h2>
     <p class="text-sm text-charcoal-500 mt-2">{{fr?'Bloquez les dates indisponibles, y compris les réservations externes.':'Block unavailable dates, including external reservations.'}}</p>
     <form @submit.prevent="blockDates" class="mt-4 grid sm:grid-cols-2 gap-3">
       <label class="host-field sm:col-span-2">{{fr?'Unité':'Unit'}}<select v-model="block.unit" required><option value="">{{fr?'Choisir une unité':'Choose a unit'}}</option><option v-for="u in units" :key="u.id" :value="u.id">{{u.name}}</option></select></label>
       <label class="host-field">{{fr?'Du':'From'}}<input v-model="block.start" type="date" :min="today" required/></label>
       <label class="host-field">{{fr?'Au (départ)':'To (check-out)'}}<input v-model="block.end" type="date" :min="nextDate(block.start)||nextDate(today)" required/></label>
       <button :disabled="busy" class="sm:col-span-2 bg-charcoal-800 text-white rounded-lg py-3 font-semibold">{{fr?'Bloquer les dates':'Block dates'}}</button>
     </form>
     <div v-for="b in hostBookings" :key="b.id" class="border-t border-cream-200 mt-4 pt-4">
       <p class="font-semibold">{{units.find(u=>u.id===b.unit_id)?.name||b.unit_id.slice(0,8)}} — {{state(b.status)}}</p>
       <p class="text-sm mt-1">{{b.check_in}} → {{b.check_out}} <span v-if="b.guests">· {{b.guests}} {{fr?'voyageur(s)':'guest(s)'}} · {{money(b.quoted_total,locale)}}</span></p>
       <p class="text-xs text-charcoal-500">{{fr?'Référence':'Reference'}} : {{b.id}}</p>
       <MarketplaceDeposit v-if="b.deposit_amount" :booking="b" host/>
       <div v-if="b.status==='requested' && enrolled.includes(b.listing_id)" class="mt-3 max-w-md">
         <label class="host-field">{{fr?'Acompte à demander (FCFA)':'Deposit to collect (FCFA)'}}
           <input type="number" inputmode="numeric" v-model.number="deposits[b.id]" min="1" :max="b.quoted_total" step="1" required />
         </label>
         <p v-if="validDeposit(deposits[b.id],b.quoted_total)" class="text-sm mt-2">
           {{fr?'Solde après acompte':'Balance after deposit'}} · {{money(b.quoted_total-deposits[b.id],locale)}}
         </p>
         <p v-else class="text-sm text-charcoal-600 mt-2">{{fr?'Saisissez un montant entier de 1 à':'Enter a whole amount from 1 to'}} {{money(b.quoted_total,locale)}}.</p>
         <p class="mt-1 text-xs text-charcoal-500">{{fr?'Une fois la demande acceptée, le montant est définitif. Le voyageur paiera depuis son compte.':'The deposit is fixed once you accept. The guest pays from their account.'}}</p>
       </div>
       <div v-if="b.status==='requested'" class="flex flex-wrap gap-2 mt-3">
         <button @click="transition(b,'confirmed')" :disabled="busy || (enrolled.includes(b.listing_id) && !validDeposit(deposits[b.id],b.quoted_total))" type="button" class="bg-turquoise-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm">{{enrolled.includes(b.listing_id)?(fr?'Accepter et demander l’acompte':'Accept and request deposit'):(fr?'Confirmer':'Confirm')}}</button>
         <button @click="transition(b,'declined')" :disabled="busy" type="button" class="border rounded-lg px-4 py-2 text-sm">{{fr?'Refuser':'Decline'}}</button>
       </div>
       <button v-if="b.status==='blocked'" @click="transition(b,'cancelled')" :disabled="busy" type="button" class="mt-2 border rounded-lg px-4 py-2 text-sm">{{fr?'Libérer les dates':'Release dates'}}</button>
     </div>
     <p v-if="!hostBookings.length&&!loading" class="mt-4 text-sm text-charcoal-500">{{fr?'Aucune demande ou date bloquée.':'No requests or blocked dates yet.'}}</p>
   </section>
   <p v-if="notice" role="status" class="text-sm text-charcoal-700">{{notice}}</p>
 </div>
</template>
<script setup>
import {validDeposit} from '#shared/utils/deposit.mjs'
import {money} from '~/utils/marketplace'
import {cameroonToday,nextDate,validStay} from '~/utils/stayDates.mjs'
const props=defineProps({userId:{type:String,required:true},listings:{type:Array,default:()=>[]}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr'),{enabled,getClient}=useMarketplaceBooking()
const stays=computed(()=>props.listings.filter(x=>x.category==='stays'))
const today=cameroonToday(),guestBookings=ref([]),hostBookings=ref([]),units=ref([]),loading=ref(false),busy=ref(false),notice=ref(''),editId=ref('')
const newUnit=()=>({listing_id:'',name:'',nightly_rate:'',cleaning_fee:0,max_guests:2,min_nights:1,max_nights:365,active:true})
const unitForm=reactive(newUnit()),block=reactive({unit:'',start:'',end:''})
const mode=useRuntimeConfig().public.bachsMode
const payments=['sandbox','production'].includes(mode)
const deposits=reactive({}),enrolled=ref([])
const columns='id,unit_id,listing_id,check_in,check_out,guests,status,quoted_total,marketplace_listings(title)'+
 (payments?',deposit_amount,marketplace_stay_payments(id,status,amount,method,currency,charge_amount,created_at,paid_at,expires_at)':'')
const labels={requested:['Requested','Demandée'],confirmed:['Confirmed','Confirmée'],declined:['Declined','Refusée'],cancelled:['Cancelled','Annulée'],blocked:['Blocked','Bloquée']}
function dateRange(b){
 const formatter=new Intl.DateTimeFormat(fr.value?'fr-FR':'en-GB',{dateStyle:'medium',timeZone:'UTC'})
 return formatter.formatRange(new Date(b.check_in),new Date(b.check_out))
}
const state=s=>labels[s]?.[fr.value?1:0]||s
let generation=0
async function load(){
 if(!enabled)return
 const current=++generation;loading.value=true
 try{
   const c=getClient(),ids=stays.value.map(l=>l.id)
   const g=await c.from('marketplace_stay_bookings').select(columns).eq('guest_id',props.userId).order('created_at',{ascending:false}).limit(100)
   if(g.error)throw g.error
   let u={data:[]},h={data:[]}
   if(ids.length){[u,h]=await Promise.all([c.from('marketplace_units').select('id,listing_id,name,nightly_rate,cleaning_fee,max_guests,min_nights,max_nights,active').in('listing_id',ids).order('name').limit(200),c.from('marketplace_stay_bookings').select(columns).in('listing_id',ids).order('created_at',{ascending:false}).limit(200)]);if(u.error||h.error)throw u.error||h.error}
   let allowed=[]
   if(payments && ids.length){
     const {data,error}=await c.from('marketplace_payment_listings').select('listing_id').in('listing_id',ids).eq('gateway','bachs_'+mode)
     if(error)throw error
     allowed=data.map(row=>row.listing_id)
   }
   if(current!==generation)return
   enrolled.value=allowed
   guestBookings.value=g.data||[];units.value=u.data||[];hostBookings.value=h.data||[]
 }catch{if(current===generation)notice.value=fr.value?'Impossible de charger les réservations.':'Could not load reservations.'}
 finally{if(current===generation)loading.value=false}
}
onMounted(()=>{load();window.addEventListener('focus',load)})
onBeforeUnmount(()=>{generation++;window.removeEventListener('focus',load)})
watch(()=>props.listings.map(l=>l.id).join(','),load)
function resetUnit(){editId.value='';Object.assign(unitForm,newUnit())}
function editUnit(u){editId.value=u.id;for(const k of Object.keys(newUnit()))unitForm[k]=u[k]}
async function perform(action,success){
 busy.value=true;notice.value=''
 try{await action();notice.value=success;await load()}
 catch(e){notice.value=e?.code==='23P01'?(fr.value?'Ces dates sont déjà occupées.':'These dates are already occupied.'):(fr.value?'Impossible d’enregistrer la modification.':'Could not save the change.')}
 finally{busy.value=false}
}
async function saveUnit(){
 const payload={...unitForm},listing_id=payload.listing_id
 delete payload.listing_id
 await perform(async()=>{
   const c=getClient(),r=editId.value?await c.from('marketplace_units').update(payload).eq('id',editId.value).select('id').single():await c.from('marketplace_units').insert({...payload,listing_id}).select('id').single()
   if(r.error)throw r.error
   resetUnit()
 },fr.value?'Unité enregistrée.':'Unit saved.')
}
async function transition(b,status){
 const patch={status}
 if(status==='confirmed' && enrolled.value.includes(b.listing_id)){
   if(!validDeposit(deposits[b.id],b.quoted_total))return
   patch.deposit_amount=deposits[b.id]
 }
 await perform(async()=>{const {error}=await getClient().from('marketplace_stay_bookings').update(patch).eq('id',b.id).eq('status',b.status).select('id').single();if(error)throw error},fr.value?'Statut mis à jour.':'Status updated.')
}
async function blockDates(){
 if(!validStay(block.start,block.end,1,{today})){notice.value=fr.value?'Vérifiez les dates.':'Check the dates.';return}
 await perform(async()=>{const {error}=await getClient().from('marketplace_stay_bookings').insert({unit_id:block.unit,check_in:block.start,check_out:block.end,guests:0,quoted_total:0,status:'blocked'});if(error)throw error;block.start='';block.end=''},fr.value?'Dates bloquées.':'Dates blocked.')
}
</script>
<style scoped>.host-field{@apply block text-sm font-medium text-charcoal-700;}.host-field input,.host-field select{@apply block w-full mt-1.5 rounded-lg border border-cream-200 px-3 py-3 text-sm bg-white;}</style>
