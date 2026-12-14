<template>
  <section class="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-16 min-h-screen">
    <h1 class="font-serif font-bold text-4xl">{{ fr?'Proposer un bien':'List your property' }}</h1>
    <p class="text-sm text-charcoal-500 mt-2 mb-7">{{ fr?'Préparez votre annonce. La publication nécessite une validation.':'Prepare your listing. Publication requires moderation.' }}</p>
    <div class="bg-white rounded-xl p-5 sm:p-8 border border-cream-200">
      <p v-if="editLoading" class="text-sm">{{fr?'Chargement…':'Loading…'}}</p><p v-else-if="editDenied" role="alert" class="text-sm text-red-700">{{fr?'Modification non autorisée.':'Editing is not authorised.'}}</p><template v-else><p class="text-xs font-semibold text-turquoise-700 mb-5">{{ fr?'Étape':'Step' }} {{step}} / 3</p>
      <form @submit.prevent="next" class="space-y-4">
        <template v-if="step===1">
          <h2 class="text-xl font-semibold">{{ fr?'Quel type d’annonce ?':'What would you like to list?' }}</h2>
          <label v-for="cat in categories" :key="cat" class="flex gap-3 items-center border border-cream-200 rounded-lg p-4 cursor-pointer" :class="draft.category===cat?'border-turquoise-600 bg-cream-50':''"><input type="radio" name="category" v-model="draft.category" :value="cat" required @change="draft.property_type=''" /><span>{{ categoryText[cat][fr?1:0] }} — {{ categoryText[cat][fr?3:2] }}</span></label>
        </template>
        <template v-else-if="step===2">
          <h2 class="text-xl font-semibold">{{ fr?'Informations sur le bien':'Property information' }}</h2>
          <label class="field">{{ fr?'Type de bien':'Property type' }}<select v-model="draft.property_type" required><option value="">{{ fr?'Sélectionner':'Select' }}</option><option v-for="row in types[draft.category]" :key="row[0]" :value="row[0]">{{ row[fr?2:1] }}</option></select></label>
          <label class="field">{{ fr?'Titre (français ou anglais)':'Title (English or French)' }}<input v-model.trim="draft.title" required minlength="3" maxlength="160" /></label>
          <label class="field">{{ fr?'Description':'Description' }}<textarea v-model.trim="draft.description" required minlength="20" maxlength="8000" rows="5" /></label>
          <div class="grid sm:grid-cols-2 gap-4">
            <label class="field">{{ fr?'Région':'Region' }}<select v-model="draft.region" required><option value="">{{fr?'Sélectionner':'Select'}}</option><option v-for="r in regions" :key="r">{{r}}</option></select></label>
            <label class="field">{{ fr?'Ville':'City' }}<input v-model.trim="draft.city" required maxlength="120" list="draft-cities"/><datalist id="draft-cities"><option v-for="city in cities" :key="city" :value="city"/></datalist></label>
            <label class="field">{{ fr?'Quartier':'Neighbourhood' }}<input v-model.trim="draft.neighborhood" required maxlength="120"/></label>
            <label class="field">{{ draft.category==='stays'?(fr?'Prix / nuit (FCFA)':'Nightly price (FCFA)'):draft.category==='rent'?(fr?'Loyer / mois (FCFA)':'Monthly rent (FCFA)'):(fr?'Prix total (FCFA)':'Total price (FCFA)') }}<input v-model.number="draft.price" type="number" min="1" max="1000000000000" step="1" required /></label>
            <label v-if="draft.category!=='stays'" class="field">{{ fr?'Surface (m²)':'Area (m²)' }}<input v-model.number="draft.area" type="number" min="1" step="1" :required="draft.category==='land'"/></label>
            <label v-if="draft.category!=='land'" class="field">{{ fr?'Chambres':'Bedrooms' }}<input v-model.number="draft.bedrooms" type="number" min="0" max="200"/></label>
            <label v-if="draft.category==='stays'" class="field">{{fr?'Voyageurs maximum':'Maximum guests'}}<input v-model.number="draft.max_guests" type="number" min="1" max="200" required/></label>
            <label v-if="draft.category==='land'" class="field">{{fr?'Titre foncier (déclaré)':'Land title (seller-declared)'}}<select v-model="draft.land_title"><option value="unspecified">{{fr?'Non précisé':'Unspecified'}}</option><option value="declared_available">{{fr?'Déclaré disponible':'Declared available'}}</option><option value="not_available">{{fr?'Non disponible':'Not available'}}</option></select></label>
            <label v-if="draft.category==='rent'" class="field">{{fr?'Avance demandée (mois)':'Advance required (months)'}}<input v-model.number="draft.advance_months" type="number" min="0" max="36"/></label>
          </div>
          <MarketplaceExtraFields :draft="draft"/>
        </template>
        <template v-else>
          <h2 class="text-xl font-semibold">{{ fr?'Aperçu de votre annonce':'Preview your listing' }}</h2>
          <div class="border border-cream-200 rounded-lg p-5">
            <p class="text-sm text-turquoise-700">{{labelForType(draft.category,draft.property_type,fr)}}</p><h3 class="font-bold text-2xl mt-1">{{draft.title}}</h3>
            <p class="text-charcoal-500">{{draft.neighborhood}}, {{draft.city}}</p><p class="font-bold mt-2">{{money(draft.price,locale)}}</p><p class="whitespace-pre-wrap mt-3">{{draft.description}}</p>
          </div>
          <p class="text-sm text-charcoal-500">{{ fr?'Le brouillon de création est enregistré sur cet appareil. Ne saisissez pas de documents d’identité ou de coordonnées privées ici.':'Your new-listing draft is saved on this device. Do not enter identity documents or private contact details here.' }}</p>
          <p v-if="!enabled" class="text-sm bg-cream-50 border border-cream-200 p-4 rounded-lg">{{ fr?'La soumission en ligne sera activée après validation de la base de données.':'Online submission is disabled until the marketplace database is validated.' }}</p>
          <p v-if="notice" role="status" class="text-sm">{{notice}}</p>
          <button v-if="enabled" type="button" :disabled="busy" @click="submit" class="rounded-lg bg-turquoise-600 text-white px-5 py-3 font-semibold disabled:opacity-50">{{realEstate?(fr?'Enregistrer et ajouter des photos':'Save and add photos'):(fr?'Soumettre pour validation':'Submit for review')}}</button>
        </template>
        <div class="flex justify-between pt-3">
          <button v-if="step>1" type="button" @click="step--" class="text-sm text-turquoise-700 px-4 py-3">{{fr?'Retour':'Back'}}</button>
          <button v-if="step<3" class="ml-auto rounded-lg bg-turquoise-600 px-6 py-3 font-semibold text-white">{{fr?'Continuer':'Continue'}}</button>
        </div>
      </form></template>
    </div>
  </section>
</template>
<script setup>
import {categories,categoryText,types,regions,cities,money,labelForType} from '~/utils/marketplace'
import {extraFields,listingExtras} from '~/utils/listingDetails.mjs'
const {locale}=useI18n()
const fr=computed(()=>locale.value==='fr')
const {enabled,getClient}=useMarketplaceClient()
const {enabled:realEstate}=useMarketplaceRealEstate()
const route=useRoute(),editId=typeof route.query.edit==='string'?route.query.edit:''
const editLoading=ref(!!editId),editDenied=ref(false)
const step=ref(1), busy=ref(false), notice=ref(''), ready=ref(false)
const initial={category:'stays',property_type:'',title:'',description:'',region:'',city:'',neighborhood:'',price:'',area:'',bedrooms:'',max_guests:'',land_title:'unspecified',advance_months:'',...extraFields}
const draft=reactive({...initial})
const storageKey='zonaville-marketplace-draft-v1'
onMounted(async()=>{
 if(editId){
   try{if(!realEstate)throw new Error('Disabled');const c=getClient(),{data:{user}}=await c.auth.getUser();const {data,error}=await c.from('marketplace_listings').select('*').eq('id',editId).maybeSingle();if(error||!user||!data||data.owner_id!==user.id||!['draft','rejected'].includes(data.status))throw new Error('Denied');for(const k of Object.keys(initial))draft[k]=data[k]??initial[k];step.value=2}catch{editDenied.value=true}finally{editLoading.value=false}
   return
 }
 try{const stored=JSON.parse(localStorage.getItem(storageKey)||'null');if(stored&&categories.includes(stored.category)){for(const key of Object.keys(initial))if(['string','number','boolean'].includes(typeof stored[key]))draft[key]=stored[key]}}catch{}ready.value=true
})
watch(draft,()=>{if(ready.value){try{localStorage.setItem(storageKey,JSON.stringify(draft))}catch{}}},{deep:true})
function next(){if(step.value<3)step.value++}
async function submit(){
  busy.value=true; notice.value=''
  try{
    const client=getClient()
    const {data:{user}}=await client.auth.getUser()
    if(!user){await navigateTo('/'+locale.value+'/marketplace/account');return}
    const nullable=v=>v===''?null:Number(v)
    const payload={owner_id:user.id,category:draft.category,property_type:draft.property_type,title:draft.title,description:draft.description,region:draft.region,city:draft.city,neighborhood:draft.neighborhood,price:Number(draft.price),area:draft.category==='stays'?null:nullable(draft.area),bedrooms:draft.category==='land'?null:nullable(draft.bedrooms),max_guests:draft.category==='stays'?nullable(draft.max_guests):null,land_title:draft.category==='land'?draft.land_title:null,advance_months:draft.category==='rent'?nullable(draft.advance_months):null,status:realEstate?'draft':'pending_review',...(realEstate?listingExtras(draft):{})}
    let result
    if(editId){delete payload.owner_id;result=await client.from('marketplace_listings').update(payload).eq('id',editId).in('status',['draft','rejected']).select('id').single()}
    else result=await client.from('marketplace_listings').insert(payload).select('id').single()
    if(result.error)throw result.error
    if(!editId){Object.assign(draft,initial);step.value=1;try{localStorage.removeItem(storageKey)}catch{}}
    await navigateTo('/'+locale.value+'/marketplace/'+(realEstate?'manage/'+result.data.id:'account'))
  }catch{notice.value=fr.value?'Impossible de soumettre cette annonce. Votre brouillon est conservé.':'Could not submit. Your draft has been retained.'}finally{busy.value=false}
}
useSeoMeta({robots:'noindex,nofollow',title:()=>fr.value?'Proposer un bien | Zonaville':'List your property | Zonaville'})
</script>
<style scoped>
.field {@apply block text-sm font-medium text-charcoal-700;}
.field input,.field select,.field textarea {@apply block w-full mt-1.5 px-3 py-3 rounded-lg border border-cream-200 bg-white text-charcoal-900;}
</style>
