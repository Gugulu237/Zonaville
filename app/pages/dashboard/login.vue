<template>
  <section class="min-h-screen bg-cream-50 flex items-center justify-center px-4">
    <div class="max-w-md w-full bg-white border border-cream-200 rounded-xl p-7">
      <h1 class="font-serif text-2xl font-bold">Zonaville Admin</h1>
      <p class="mt-3 text-sm text-charcoal-600">{{fr?'Connectez-vous avec votre compte administrateur Supabase.':'Sign in with your authorised Supabase administrator account.'}}</p>
      <p v-if="!enabled" class="mt-4 text-sm text-charcoal-600">{{fr?'Accès administrateur désactivé pendant la validation de la base de données.':'Administrator access is disabled in this preview until the database security cutover is validated.'}}</p>
      <form v-else @submit.prevent="signIn" class="mt-5 space-y-4">
        <label class="block text-sm">Email<input v-model.trim="email" required type="email" autocomplete="email" class="block border rounded-lg p-3 w-full mt-1"/></label>
        <label class="block text-sm">{{fr?'Mot de passe':'Password'}}<input v-model="password" required type="password" autocomplete="current-password" class="block border rounded-lg p-3 w-full mt-1"/></label>
        <button :disabled="busy" class="rounded-lg bg-turquoise-600 text-white p-3 w-full">{{fr?'Connexion':'Sign in'}}</button>
      </form>
      <p v-if="notice" role="alert" class="mt-3 text-red-700 text-sm">{{notice}}</p>
    </div>
  </section>
</template>
<script setup>
definePageMeta({layout:false})
const {locale}=useI18n(),fr=computed(()=>locale.value==='fr')
const {enabled,getClient}=useMarketplaceClient()
const email=ref(''),password=ref(''),busy=ref(false),notice=ref('')
async function signIn(){
 busy.value=true
 try{
   const c=getClient(),{data,error}=await c.auth.signInWithPassword({email:email.value,password:password.value})
   if(error||data.user?.app_metadata?.zonaville_role!=='admin'){if(!error)await c.auth.signOut();throw Error('Unauthorised')}
   await navigateTo('/'+locale.value+'/dashboard/apartments')
 }catch{notice.value=fr.value?'Accès refusé.':'Access denied.'}finally{busy.value=false;password.value=''}
}
useSeoMeta({robots:'noindex,nofollow'})
</script>
