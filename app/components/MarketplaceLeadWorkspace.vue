<template>
 <section v-if="enabled" class="mt-9 border border-cream-200 rounded-xl bg-white p-5">
   <h2 class="text-2xl font-semibold">{{fr?'Demandes et messagerie':'Enquiries and messages'}}</h2>
   <div class="flex gap-2 mt-4">
     <button v-for="mode in ['customer','provider']" :key="mode" @click="tab=mode;selected=null;messages=[]" class="border rounded-lg px-4 py-2 text-sm" :class="tab===mode?'border-turquoise-600 text-turquoise-700':'border-cream-200'">{{mode==='customer'?(fr?'Mes demandes':'My enquiries'):(fr?'Demandes reçues':'Received leads')}}</button>
   </div>
   <p v-if="loading" class="text-sm mt-4">{{fr?'Chargement…':'Loading…'}}</p>
   <p v-else-if="!visible.length" class="text-sm text-charcoal-500 mt-4">{{fr?'Aucune demande.':'No enquiries yet.'}}</p>
   <div class="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-5 mt-4">
     <div class="space-y-2">
       <button v-for="e in visible" :key="e.id" type="button" @click="open(e)" class="text-left border rounded-lg p-3 w-full" :class="selected?.id===e.id?'border-turquoise-600 bg-cream-50':'border-cream-200'">
         <p class="font-medium text-sm">{{e.marketplace_listings?.title||e.listing_id.slice(0,8)}}</p>
         <p class="text-xs text-charcoal-500 mt-1">{{label(e.status)}} · {{e.kind==='viewing'?(fr?'Visite':'Viewing'):(fr?'Information':'Enquiry')}}</p>
         <p v-if="e.visit_at" class="text-xs mt-1">{{formatVisit(e.visit_at,locale)}}</p>
       </button>
     </div>
     <div v-if="selected" class="border border-cream-200 rounded-lg p-4 min-w-0">
       <div class="flex justify-between items-start gap-2"><h3 class="font-semibold">{{selected.marketplace_listings?.title||selected.listing_id.slice(0,8)}}</h3><span class="text-xs text-turquoise-700">{{label(selected.status)}}</span></div>
       <p v-if="selected.visit_at" class="text-sm mt-2">{{fr?'Visite souhaitée':'Requested visit'}} : {{formatVisit(selected.visit_at,locale)}} ({{fr?'heure locale':'local time'}})</p>
       <div class="bg-cream-50 rounded-lg p-3 mt-4 text-sm whitespace-pre-wrap break-words">{{selected.message}}</div>
       <p v-if="threadLoading" class="text-xs mt-3">{{fr?'Chargement des messages…':'Loading messages…'}}</p>
       <div class="space-y-2 mt-3 max-h-96 overflow-y-auto">
         <div v-for="m in messages" :key="m.id" class="rounded-lg p-3 text-sm whitespace-pre-wrap break-words" :class="m.sender_id===userId?'bg-turquoise-50 text-charcoal-800 ml-5':'bg-cream-50 mr-5'"><p class="text-xs font-medium mb-1">{{m.sender_id===userId?(fr?'Vous':'You'):(fr?'Interlocuteur':'Other participant')}} · {{formatVisit(m.created_at,locale)}}</p>{{m.body}}</div>
       </div>
       <button type="button" @click="open(selected)" class="text-xs underline text-turquoise-700 mt-3">{{fr?'Actualiser':'Refresh thread'}}</button>
       <form v-if="!terminal" @submit.prevent="reply" class="mt-4"><label class="text-sm block">{{fr?'Réponse':'Reply'}}<textarea v-model.trim="body" maxlength="3000" required rows="3" class="block border border-cream-200 rounded-lg w-full p-3 mt-1"/></label><button :disabled="busy" class="bg-turquoise-600 rounded-lg px-4 py-2 mt-2 text-white text-sm">{{fr?'Envoyer':'Send'}}</button></form>
       <div v-if="!terminal" class="flex flex-wrap gap-2 mt-4">
         <button v-for="s in transitions" :key="s" type="button" :disabled="busy" @click="changeStatus(s)" class="text-xs border border-cream-200 rounded-lg px-3 py-2 hover:border-turquoise-600">{{label(s)}}</button>
       </div>
     </div>
   </div>
   <p v-if="notice" role="status" class="text-sm mt-4">{{notice}}</p>
 </section>
</template>
<script setup>
import {formatVisit,leadStatus,providerTransitions} from '~/utils/listingDetails.mjs'
const props=defineProps({userId:{type:String,required:true},listings:{type:Array,default:()=>[]}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr'),{enabled,getClient}=useMarketplaceRealEstate()
const outgoing=ref([]),incoming=ref([]),tab=ref('customer'),selected=ref(null),messages=ref([]),loading=ref(false),threadLoading=ref(false),busy=ref(false),notice=ref(''),body=ref('')
const visible=computed(()=>tab.value==='customer'?outgoing.value:incoming.value)
const terminal=computed(()=>!selected.value||['completed','closed'].includes(selected.value.status))
const transitions=computed(()=>terminal.value?[]:tab.value==='customer'?['closed']:providerTransitions(selected.value))
const label=s=>leadStatus[s]?.[fr.value?1:0]||s
const cols='id,listing_id,customer_id,kind,message,visit_at,status,created_at,marketplace_listings(title)'
let generation=0,threadGeneration=0
async function load(){
 if(!enabled)return
 const n=++generation;loading.value=true
 try{
   const c=getClient(),ids=props.listings.filter(l=>l.category!=='stays').map(l=>l.id)
   const a=await c.from('marketplace_enquiries').select(cols).eq('customer_id',props.userId).order('created_at',{ascending:false}).limit(100)
   const b=ids.length?await c.from('marketplace_enquiries').select(cols).in('listing_id',ids).order('created_at',{ascending:false}).limit(100):{data:[]}
   if(a.error||b.error)throw a.error||b.error
   if(n!==generation)return
   outgoing.value=a.data||[];incoming.value=b.data||[]
   if(selected.value)selected.value=visible.value.find(e=>e.id===selected.value.id)||null
 }catch{notice.value=fr.value?'Impossible de charger les demandes.':'Could not load enquiries.'}
 finally{if(n===generation)loading.value=false}
}
async function open(e){
 if(!e)return
 const n=++threadGeneration
 if(selected.value?.id!==e.id){messages.value=[];body.value=''}
 selected.value=e;threadLoading.value=true
 try{
   const {data,error}=await getClient().from('marketplace_messages').select('id,sender_id,body,created_at').eq('enquiry_id',e.id).order('created_at',{ascending:false}).limit(100)
   if(error)throw error
   if(n===threadGeneration&&selected.value?.id===e.id)messages.value=(data||[]).reverse()
 }catch{notice.value=fr.value?'Impossible de charger la conversation.':'Could not load the conversation.'}
 finally{if(n===threadGeneration)threadLoading.value=false}
}
onMounted(load)
watch(()=>props.listings.map(l=>l.id).join(','),load)
async function reply(){
 const e=selected.value;if(!e||terminal.value||busy.value)return
 busy.value=true;notice.value=''
 try{const {error}=await getClient().from('marketplace_messages').insert({enquiry_id:e.id,body:body.value});if(error)throw error;if(selected.value?.id===e.id){body.value='';await open(e)}}
 catch{notice.value=fr.value?'Message non envoyé.':'Message not sent.'}finally{busy.value=false}
}
async function changeStatus(status){
 const e=selected.value;if(!e||busy.value)return
 busy.value=true;notice.value=''
 try{const {error}=await getClient().from('marketplace_enquiries').update({status}).eq('id',e.id).eq('status',e.status).select('id').single();if(error)throw error;await load();notice.value=fr.value?'Statut mis à jour.':'Status updated.'}
 catch{notice.value=fr.value?'Modification impossible. Actualisez la demande.':'Could not update. Refresh the enquiry.'}finally{busy.value=false}
}
</script>
