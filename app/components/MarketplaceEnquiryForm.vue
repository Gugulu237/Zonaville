<template>
 <div class="mt-5">
   <p v-if="!enabled" class="text-sm text-charcoal-500">{{fr?'La messagerie de cette annonce n’est pas encore activée.':'Messaging for this listing is not enabled yet.'}}</p>
   <form v-else @submit.prevent="send" class="space-y-3">
     <div class="grid grid-cols-2 gap-2">
       <button type="button" v-for="k in ['enquiry','viewing']" :key="k" @click="kind=k" :aria-pressed="kind===k" class="border rounded-lg p-3 text-sm font-medium" :class="kind===k?'border-turquoise-600 bg-cream-50 text-turquoise-700':'border-cream-200'">{{k==='enquiry'?(fr?'Contacter':'Contact provider'):(fr?'Visiter':'Request a visit')}}</button>
     </div>
     <template v-if="kind==='viewing'">
       <label class="text-sm block">{{fr?'Date souhaitée':'Preferred date'}}<input v-model="date" type="date" :min="today" required class="contact-input"/></label>
       <label class="text-sm block">{{fr?'Heure (Cameroun)':'Time (Cameroon)'}}<input v-model="time" type="time" required class="contact-input"/></label>
     </template>
     <label class="block text-sm">{{fr?'Votre message':'Your message'}}<textarea v-model.trim="message" required minlength="10" maxlength="3000" rows="4" class="contact-input" :placeholder="fr?'Présentez votre demande…':'Tell the provider what you are looking for…'"/></label>
     <p class="text-xs text-charcoal-500">{{fr?'Votre message sera partagé avec le propriétaire via Zonaville. La visite doit être confirmée. Ne versez pas d’argent avant vérification indépendante.':'Your message is shared with the provider through Zonaville. A viewing must be confirmed. Do not make payments before independent checks.'}}</p>
     <button :disabled="busy" type="submit" class="bg-turquoise-600 text-white rounded-lg p-3 w-full font-semibold disabled:opacity-50">{{fr?'Envoyer la demande':'Send enquiry'}}</button>
     <p v-if="notice" role="status" class="text-sm">{{notice}}</p>
     <NuxtLink v-if="needsLogin||sent" :to="'/'+locale+'/marketplace/account'" class="text-sm underline text-turquoise-700">{{sent?(fr?'Voir mes demandes':'View my enquiries'):(fr?'Connexion / inscription':'Sign in / register')}}</NuxtLink>
   </form>
 </div>
</template>
<script setup>
import {cameroonToday} from '~/utils/stayDates.mjs'
import {visitTimestamp} from '~/utils/listingDetails.mjs'
const props=defineProps({listingId:{type:String,required:true}})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr'),{enabled,getClient}=useMarketplaceRealEstate()
const today=cameroonToday(),kind=ref('enquiry'),date=ref(''),time=ref(''),message=ref(''),busy=ref(false),notice=ref(''),needsLogin=ref(false),sent=ref(false)
async function send(){
 if(busy.value)return
 const visit=kind.value==='viewing'?visitTimestamp(date.value,time.value,today):null
 if(kind.value==='viewing'&&(!visit||Date.parse(visit)<=Date.now()||Date.parse(visit)>Date.now()+180*86400000)){notice.value=fr.value?'Choisissez une date et une heure futures (180 jours maximum).':'Choose a future date and time (within 180 days).';return}
 busy.value=true;notice.value='';sent.value=false;needsLogin.value=false
 const payload={listing_id:props.listingId,kind:kind.value,message:message.value,visit_at:visit}
 try{
  const c=getClient(),{data:{user},error:authError}=await c.auth.getUser()
  if(authError||!user){needsLogin.value=true;notice.value=fr.value?'Connectez-vous pour envoyer votre demande.':'Sign in to send your enquiry.';return}
  const {error}=await c.from('marketplace_enquiries').insert(payload)
  if(error)throw error
  sent.value=true;message.value='';notice.value=fr.value?'Demande enregistrée. Le propriétaire peut répondre dans votre espace.':'Enquiry recorded. The provider can reply in your account.'
 }catch(e){notice.value=e?.code==='23505'?(fr.value?'Une demande ouverte existe déjà pour ce bien.':'You already have an open enquiry of this kind for this property.'):(fr.value?'Impossible d’envoyer la demande.':'Unable to send the enquiry.')}
 finally{busy.value=false}
}
</script>
<style scoped>.contact-input{@apply block w-full mt-1.5 px-3 py-3 border border-cream-200 rounded-lg bg-white text-sm;}</style>
