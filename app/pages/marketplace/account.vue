<template>
  <section class="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16 min-h-screen">
    <h1 class="font-serif font-bold text-4xl mb-5">{{fr?'Votre compte':'Your account'}}</h1>
    <div v-if="!enabled" class="bg-white border border-cream-200 rounded-xl p-6">
      <p>{{fr?'Les comptes de la marketplace ne sont pas encore activés.':'Marketplace accounts are not enabled in this preview.'}}</p>
      <NuxtLink :to="'/'+locale+'/marketplace/new'" class="text-turquoise-700 inline-block mt-3">{{fr?'Préparer une annonce':'Prepare a listing'}}</NuxtLink>
    </div>
    <div v-else-if="loading" class="p-5">{{fr?'Chargement…':'Loading…'}}</div>
    <div v-else-if="!user" class="max-w-md bg-white border border-cream-200 rounded-xl p-6">
      <h2 class="font-semibold text-xl mb-4">{{signup?(fr?'Créer un compte':'Create an account'):(fr?'Connexion':'Sign in')}}</h2>
      <form @submit.prevent="authenticate" class="space-y-4">
        <label class="block text-sm">{{fr?'Adresse e-mail':'Email address'}}<input type="email" v-model.trim="email" required class="account-input" autocomplete="email" /></label>
        <label class="block text-sm">{{fr?'Mot de passe':'Password'}}<input type="password" v-model="password" required minlength="8" :autocomplete="signup?'new-password':'current-password'" class="account-input"/></label>
        <button :disabled="busy" class="bg-turquoise-600 text-white font-semibold rounded-lg py-3 px-6 disabled:opacity-50">{{signup?(fr?'S’inscrire':'Register'):(fr?'Se connecter':'Sign in')}}</button>
        <button type="button" @click="signup=!signup" class="block text-turquoise-700 text-sm">{{signup?(fr?'Déjà inscrit ?':'Already registered?'):(fr?'Créer un compte':'Create an account')}}</button>
      </form>
    </div>
    <div v-else>
      <div class="bg-white border border-cream-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3"><span>{{user.email}}</span><button @click="logout" class="text-sm text-turquoise-700">{{fr?'Déconnexion':'Sign out'}}</button></div>
      <MarketplaceBookingWorkspace :key="'booking-'+user.id" :user-id="user.id" :listings="listings"/>
      <div class="flex items-center justify-between my-6 gap-3"><h2 class="text-2xl font-semibold">{{fr?'Mes annonces':'My listings'}}</h2><NuxtLink :to="'/'+locale+'/marketplace/new'" class="bg-turquoise-600 text-white rounded-lg px-4 py-3 text-sm">{{fr?'Nouvelle annonce':'New listing'}}</NuxtLink></div>
      <p v-if="!listings.length" class="text-charcoal-500">{{fr?'Aucune annonce.':'No listings yet.'}}</p>
      <div v-for="item in listings" :key="item.id" class="bg-white border border-cream-200 rounded-lg p-4 mb-3 flex flex-wrap gap-3 justify-between"><div><p class="font-semibold">{{item.title}}</p><p class="text-sm text-charcoal-500">{{item.city}} · {{statusLabel(item.status)}}</p></div><NuxtLink v-if="realEstate" :to="'/'+locale+'/marketplace/manage/'+item.id" class="text-turquoise-700 text-sm">{{fr?'Gérer':'Manage'}}</NuxtLink><NuxtLink v-else-if="item.status==='published'" :to="'/'+locale+'/marketplace/listing/'+item.id" class="text-turquoise-700 text-sm">{{fr?'Voir':'View'}}</NuxtLink></div>
      <MarketplaceLeadWorkspace :key="'leads-'+user.id" :user-id="user.id" :listings="listings"/>
      <div v-if="isAdmin" class="mt-8">
        <h2 class="font-semibold text-2xl mb-4">{{fr?'Modération':'Moderation'}}</h2>
        <NuxtLink :to="'/'+locale+'/dashboard/apartments'" class="text-turquoise-700 text-sm">{{fr?'Gérer les hébergements existants':'Manage existing accommodation'}}</NuxtLink>
        <p v-if="!pending.length" class="mt-4 text-sm">{{fr?'Aucune annonce à examiner.':'No listings awaiting review.'}}</p>
        <div v-for="item in pending" :key="item.id" class="bg-white border border-cream-200 p-5 mt-3 rounded-lg"><p class="font-semibold">{{item.title}}</p><p class="text-sm mt-2">{{item.category}} · {{item.city}} · {{item.neighborhood}} · {{item.price}} FCFA</p><p class="whitespace-pre-wrap text-sm mt-2">{{item.description}}</p><p class="text-xs mt-2">{{fr?'Vérifiez les informations et autorisations avant publication.':'Review information and authorisation before publishing.'}}</p><NuxtLink v-if="realEstate" :to="'/'+locale+'/marketplace/manage/'+item.id" class="block text-turquoise-700 mt-3 font-semibold">{{fr?'Examiner l’annonce et ses photos':'Review listing and photos'}}</NuxtLink><template v-else><button @click="moderate(item,'published')" :disabled="busy" class="mt-3 bg-turquoise-600 text-white rounded-lg px-4 py-2 mr-2">{{fr?'Publier':'Publish'}}</button><button @click="moderate(item,'rejected')" :disabled="busy" class="mt-3 border rounded-lg px-4 py-2">{{fr?'Refuser':'Reject'}}</button></template></div>
      </div>
    </div>
    <p v-if="notice" role="status" class="mt-4 text-sm text-charcoal-700">{{notice}}</p>
  </section>
</template>
<script setup>
const {locale}=useI18n()
const route=useRoute()
const fr=computed(()=>locale.value==='fr')
const {enabled,getClient}=useMarketplaceClient()
const {enabled:realEstate}=useMarketplaceRealEstate()
const loading=ref(enabled), busy=ref(false), signup=ref(false), email=ref(''), password=ref(''), user=ref(null), listings=ref([]), pending=ref([]), notice=ref('')
const isAdmin=computed(()=>user.value?.app_metadata?.zonaville_role==='admin')
function statusLabel(status){const labels={draft:['Draft','Brouillon'],pending_review:['Pending review','En attente'],published:['Published','Publié'],rejected:['Rejected','Refusé'],archived:['Archived','Archivé'],reserved:['Reserved','Réservé'],sold:['Sold','Vendu'],rented:['Rented','Loué'],expired:['Expired','Expiré']};return labels[status]?.[fr.value?1:0]||status}
async function load(){
  if(!enabled)return
  loading.value=true
  try{
    const c=getClient(), {data:{user:u}}=await c.auth.getUser()
    user.value=u;listings.value=[];pending.value=[]
    if(u){
      const own=await c.from('marketplace_listings').select('id,title,status,city,category').eq('owner_id',u.id).order('updated_at',{ascending:false}).limit(100)
      if(own.error)throw own.error
      listings.value=own.data||[]
      if(isAdmin.value){const review=await c.from('marketplace_listings').select('id,title,description,category,city,neighborhood,price').eq('status','pending_review').order('created_at').limit(100);if(review.error)throw review.error;pending.value=review.data||[]}
    }
  }catch{notice.value=fr.value?'Impossible de charger le compte.':'Could not load account.'}finally{loading.value=false}
}
onMounted(load)
async function authenticate(){
  busy.value=true;notice.value=''
  try{
    const c=getClient()
    const result=signup.value?await c.auth.signUp({email:email.value,password:password.value}):await c.auth.signInWithPassword({email:email.value,password:password.value})
    if(result.error)throw result.error
    password.value=''
    if(signup.value&&!result.data.session)notice.value=fr.value?'Consultez votre e-mail pour confirmer votre compte.':'Check your email to confirm your account.'
    await load()
    const {stay,checkin,checkout,guests,unit}=route.query
    if(user.value && typeof stay==='string' && /^\/(?:en|fr)\/(?:apartments|marketplace\/listing)\/[A-Za-z0-9_-]+$/.test(stay)){
      await navigateTo({path:stay,query:{checkin,checkout,guests,unit}})
    }
  }catch{notice.value=fr.value?'Connexion ou inscription impossible. Vérifiez vos informations.':'Unable to sign in or register. Check your details.'}finally{busy.value=false}
}
async function logout(){await getClient().auth.signOut();await load()}
async function moderate(item,status){
  if(!isAdmin.value)return
  busy.value=true
  try{const {error}=await getClient().from('marketplace_listings').update({status}).eq('id',item.id).eq('status','pending_review').select('id').single();if(error)throw error;await load()}catch{notice.value=fr.value?'Modification impossible.':'Could not update listing.'}finally{busy.value=false}
}
useSeoMeta({robots:'noindex,nofollow',title:()=>fr.value?'Compte | Zonaville':'Account | Zonaville'})
</script>
<style scoped>.account-input{@apply block w-full mt-1 px-3 py-3 border border-cream-200 rounded-lg;}</style>
