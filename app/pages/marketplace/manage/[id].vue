<template>
 <section class="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16 min-h-screen">
   <NuxtLink :to="'/'+locale+'/marketplace/account'" class="text-sm text-turquoise-700">{{fr?'Retour au compte':'Back to account'}}</NuxtLink>
   <h1 class="font-serif text-3xl font-bold mt-3">{{fr?'Gérer l’annonce':'Manage listing'}}</h1>
   <p v-if="!enabled" class="mt-4">{{fr?'Gestion des annonces désactivée dans cet aperçu.':'Listing management is disabled in this preview.'}}</p>
   <p v-else-if="loading" class="mt-4">{{fr?'Chargement…':'Loading…'}}</p>
   <p v-else-if="!item" class="mt-4 text-charcoal-500">{{fr?'Annonce indisponible ou accès refusé.':'Listing unavailable or access denied.'}}</p>
   <div v-else class="mt-5 grid lg:grid-cols-[minmax(0,1fr)_300px] gap-5">
     <div class="space-y-5">
       <div class="bg-white p-5 rounded-xl border border-cream-200"><h2 class="font-semibold text-2xl">{{item.title}}</h2><p class="mt-1 text-sm text-charcoal-500">{{item.neighborhood}}, {{item.city}} · {{money(item.price,locale)}}</p><p class="mt-3 text-sm whitespace-pre-wrap">{{item.description}}</p><MarketplaceListingSpecs :item="item"/></div>
       <div class="bg-white p-5 rounded-xl border border-cream-200">
         <h2 class="font-semibold text-xl">{{fr?'Photos du bien':'Property photos'}}</h2>
         <p class="text-xs text-charcoal-500 mt-2">{{fr?'La première photo est la couverture. Ajoutez uniquement des photos que vous avez le droit de publier. Maximum 20.':'The first photo is the cover. Only upload photos you have permission to publish. Maximum 20.'}}</p>
         <label v-if="editable" class="block mt-4 text-sm font-medium">{{fr?'Ajouter des photos':'Add photos'}}<input @change="upload" type="file" accept="image/jpeg,image/png,image/webp" multiple :disabled="busy||paths.length>=20" class="block mt-2 w-full text-sm"/></label>
         <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
           <div v-for="(path,i) in paths" :key="path" class="border border-cream-200 rounded-lg overflow-hidden">
             <img v-if="urls[path]" :src="urls[path]" :alt="item.title+' '+(i+1)" class="aspect-[4/3] object-cover w-full"/><div v-else class="aspect-[4/3] bg-cream-50 grid place-items-center text-xs">{{fr?'Photo indisponible':'Photo unavailable'}}</div>
             <p class="p-2 text-xs font-semibold">{{i===0?(fr?'Couverture':'Cover'):(fr?'Photo ':'Photo ')+(i+1)}}</p>
             <div v-if="editable" class="flex flex-wrap gap-2 px-2 pb-2"><button type="button" v-if="i>0" :disabled="busy" @click="move(i,-1)" class="text-xs text-turquoise-700">{{fr?'Monter':'Move up'}}</button><button type="button" v-if="i<paths.length-1" :disabled="busy" @click="move(i,1)" class="text-xs text-turquoise-700">{{fr?'Descendre':'Move down'}}</button><button type="button" :disabled="busy" @click="remove(i)" class="text-xs text-red-700">{{fr?'Retirer':'Remove'}}</button></div>
           </div>
         </div>
       </div>
     </div>
     <aside class="bg-white rounded-xl border border-cream-200 p-5 self-start space-y-3">
       <h2 class="font-semibold">{{fr?'État de l’annonce':'Listing status'}}</h2><p class="text-sm">{{statusLabel(item.status)}}</p>
       <NuxtLink v-if="editable" :to="{path:'/'+locale+'/marketplace/new',query:{edit:item.id}}" class="block border border-cream-200 rounded-lg px-4 py-3 text-sm text-center">{{fr?'Modifier les informations':'Edit listing information'}}</NuxtLink>
       <button v-if="editable" :disabled="busy||!paths.length" @click="setStatus('pending_review')" class="w-full bg-turquoise-600 text-white p-3 rounded-lg font-semibold disabled:opacity-50">{{fr?'Soumettre à la modération':'Submit for review'}}</button>
       <template v-if="isAdmin&&item.status==='pending_review'">
         <p class="text-xs text-charcoal-500">{{fr?'Examinez les photos, la description et les autorisations. La publication ne garantit pas le titre foncier.':'Review photos, description and authorisation. Publishing does not guarantee legal title.'}}</p>
         <button :disabled="busy||!paths.length" @click="setStatus('published')" class="w-full bg-turquoise-600 text-white p-3 rounded-lg">{{fr?'Publier':'Publish'}}</button><button :disabled="busy" @click="setStatus('rejected')" class="w-full border rounded-lg p-3">{{fr?'Refuser':'Reject'}}</button>
       </template>
       <template v-if="isOwner&&['published','reserved','archived','sold','rented','expired'].includes(item.status)">
         <button :disabled="busy" @click="setStatus('draft')" class="w-full border rounded-lg p-3 text-sm">{{fr?'Retirer et modifier':'Withdraw to edit'}}</button>
         <button v-if="item.status!=='archived'" :disabled="busy" @click="setStatus('archived')" class="w-full border rounded-lg p-3 text-sm">{{fr?'Archiver':'Archive'}}</button>
         <button v-if="item.status==='published'&&['buy','land'].includes(item.category)" :disabled="busy" @click="setStatus('sold')" class="w-full border rounded-lg p-3 text-sm">{{fr?'Marquer vendu':'Mark sold'}}</button>
         <button v-if="item.status==='published'&&item.category==='rent'" :disabled="busy" @click="setStatus('rented')" class="w-full border rounded-lg p-3 text-sm">{{fr?'Marquer loué':'Mark rented'}}</button>
       </template>
       <NuxtLink v-if="item.status==='published'" :to="'/'+locale+'/marketplace/listing/'+item.id" class="block text-center text-sm text-turquoise-700">{{fr?'Voir l’annonce publique':'View public listing'}}</NuxtLink>
       <p v-if="item.status==='pending_review'&&!isAdmin" class="text-xs text-charcoal-500">{{fr?'L’annonce est verrouillée pendant la modération.':'Listing is locked during review.'}}</p>
       <p v-if="notice" role="status" class="text-sm">{{notice}}</p>
     </aside>
   </div>
 </section>
</template>
<script setup>
import {money} from '~/utils/marketplace'
import {PHOTO_BUCKET,preparePropertyPhoto} from '~/utils/propertyPhotos.mjs'
const route=useRoute(),{locale}=useI18n(),fr=computed(()=>locale.value==='fr'),{enabled,getClient}=useMarketplaceRealEstate()
const item=ref(null),user=ref(null),loading=ref(enabled),busy=ref(false),notice=ref(''),urls=ref({})
const paths=computed(()=>item.value?.photo_paths||[])
const isOwner=computed(()=>!!user.value&&item.value?.owner_id===user.value.id),isAdmin=computed(()=>user.value?.app_metadata?.zonaville_role==='admin')
const editable=computed(()=>isOwner.value&&['draft','rejected'].includes(item.value?.status))
const labels={draft:['Draft','Brouillon'],pending_review:['Pending review','En attente'],published:['Published','Publié'],rejected:['Rejected','Refusé'],archived:['Archived','Archivé'],sold:['Sold','Vendu'],rented:['Rented','Loué'],reserved:['Reserved','Réservé'],expired:['Expired','Expiré']}
const statusLabel=s=>labels[s]?.[fr.value?1:0]||s
async function load(){
 if(!enabled)return
 loading.value=true
 try{
  const c=getClient(),{data:{user:u}}=await c.auth.getUser()
  user.value=u
  if(!u)return
  const {data,error}=await c.from('marketplace_listings').select('*').eq('id',String(route.params.id)).maybeSingle()
  if(error||!data||data.owner_id!==u.id&&u.app_metadata?.zonaville_role!=='admin')return
  item.value=data;await loadUrls()
 }catch{notice.value=fr.value?'Impossible de charger l’annonce.':'Could not load the listing.'}finally{loading.value=false}
}
async function loadUrls(){
 urls.value={}
 if(!paths.value.length)return
 const {data,error}=await getClient().storage.from(PHOTO_BUCKET).createSignedUrls(paths.value,600)
 if(error)return
 urls.value=Object.fromEntries((data||[]).filter(x=>x.signedUrl).map(x=>[x.path,x.signedUrl]))
}
onMounted(load)
async function savePaths(next){
 const {data,error}=await getClient().from('marketplace_listings').update({photo_paths:next}).eq('id',item.value.id).eq('status',item.value.status).select('*').single()
 if(error)throw error
 item.value=data;await loadUrls()
}
async function upload(event){
 const input=event.target,files=Array.from(input.files||[]).slice(0,20-paths.value.length)
 if(!editable.value||busy.value||!files.length)return
 busy.value=true;notice.value=''
 let uploaded=[],failed=0
 const c=getClient()
 try{
  for(const file of files){
   try{
    const blob=await preparePropertyPhoto(file),path=user.value.id+'/'+item.value.id+'/'+crypto.randomUUID()+'.jpg'
    const {error}=await c.storage.from(PHOTO_BUCKET).upload(path,blob,{contentType:'image/jpeg',upsert:false,cacheControl:'60'})
    if(error)throw error
    uploaded.push(path)
   }catch{failed++}
  }
  if(uploaded.length){try{await savePaths([...paths.value,...uploaded])}catch(e){await c.storage.from(PHOTO_BUCKET).remove(uploaded);throw e}}
  notice.value=(fr.value?'Photos ajoutées : ':'Photos added: ')+uploaded.length+(failed?(fr.value?' · Échecs : ':' · Failed: ')+failed:'')
 }catch{notice.value=fr.value?'Impossible d’enregistrer les photos.':'Unable to save photos.'}
 finally{busy.value=false;input.value=''}
}
async function move(i,d){
 if(!editable.value||busy.value)return
 const next=[...paths.value];if(i+d<0||i+d>=next.length)return
 ;[next[i],next[i+d]]=[next[i+d],next[i]]
 busy.value=true;try{await savePaths(next)}catch{notice.value=fr.value?'Ordre non enregistré.':'Order not saved.'}finally{busy.value=false}
}
async function remove(i){
 if(!editable.value||busy.value)return
 const p=paths.value[i];busy.value=true
 try{await savePaths(paths.value.filter(x=>x!==p));const {error}=await getClient().storage.from(PHOTO_BUCKET).remove([p]);notice.value=error?(fr.value?'Photo retirée de l’annonce, nettoyage du fichier à faire.':'Photo removed from listing; file cleanup still needed.'):(fr.value?'Photo retirée.':'Photo removed.')}
 catch{notice.value=fr.value?'Suppression impossible.':'Could not remove photo.'}finally{busy.value=false}
}
async function setStatus(status){
 if(busy.value)return
 busy.value=true
 try{const {data,error}=await getClient().from('marketplace_listings').update({status}).eq('id',item.value.id).eq('status',item.value.status).select('*').single();if(error)throw error;item.value=data;notice.value=fr.value?'Statut enregistré.':'Status saved.';await loadUrls()}
 catch{notice.value=fr.value?'Statut non enregistré. Vérifiez les photos et les autorisations.':'Status not saved. Check photos and permissions.'}finally{busy.value=false}
}
useSeoMeta({robots:'noindex,nofollow',title:'Manage listing | Zonaville'})
</script>
