<template>
  <section v-if="booking.deposit_amount" class="mt-4 rounded-xl border border-cream-200 bg-cream-50 p-4 text-sm">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="font-semibold text-charcoal-700">{{ fr ? 'Acompte' : 'Booking deposit' }}</span>
      <span class="rounded-full px-3 py-1 text-xs font-semibold" :class="paid ? 'bg-turquoise-100 text-turquoise-800' : 'bg-cream-200 text-charcoal-700'" role="status">
        {{ labels[status]?.[fr ? 1 : 0] }}
      </span>
    </div>
    <div class="mt-2 text-2xl font-bold text-charcoal-900">{{ money(booking.deposit_amount, locale) }}</div>
    <p class="mt-1 text-charcoal-600" v-if="!blocked">
      {{ paid ? (fr ? 'Solde restant' : 'Remaining balance') : (fr ? 'Solde après acompte' : 'Balance after deposit') }}
      <strong>{{ money(booking.quoted_total - booking.deposit_amount, locale) }}</strong>
    </p>
    <p v-if="mode==='sandbox'" class="mt-2 font-medium text-amber-900">
      {{ fr ? 'Mode test Bachs. Aucun débit réel.' : 'Bachs test mode. No real charge.' }}
    </p>
    <p v-if="payment && (paid || blocked)" class="mt-2 break-all text-xs text-charcoal-600">
      {{ fr ? 'Référence du paiement' : 'Payment reference' }} · {{ payment.id }}
    </p>
    <p v-if="blocked" class="mt-2">{{ fr ? 'Contactez Zonaville avant tout nouveau paiement.' : 'Contact Zonaville before paying again.' }}</p>
    <template v-if="!host && !paid && !blocked">
      <p v-if="booking.check_in < today" class="mt-3">{{ fr ? 'Contactez votre hôte pour le règlement.' : 'Contact your host about payment.' }}</p>
      <template v-else>
        <fieldset :disabled="busy || locked" class="mt-4 space-y-2">
          <legend class="mb-2 font-semibold">{{ fr ? 'Mode de paiement' : 'Payment method' }}</legend>
          <label class="method" :class="{chosen:method==='mobile_money'}">
            <input type="radio" v-model="method" value="mobile_money" />
            <Smartphone :size="20" aria-hidden="true" />
            <span>Mobile money
              <small>{{ fr ? 'Choisissez MTN ou Orange Money si disponible dans Bachs.' : 'Choose MTN or Orange Money where available in Bachs.' }}</small>
            </span>
          </label>
          <label v-if="cardEnabled && euros" class="method" :class="{chosen:method==='card'}">
            <input type="radio" v-model="method" value="card" />
            <CreditCard :size="20" aria-hidden="true" />
            <span>{{ fr ? 'Carte bancaire' : 'Credit or debit card' }} · {{ euros }}
              <small>{{ fr ? 'Débit en euros. 1 € = 655,957 FCFA.' : 'Charged in euros. €1 = 655.957 FCFA.' }}</small>
            </span>
          </label>
        </fieldset>
        <p v-if="locked && payment.expires_at" class="mt-3 text-xs text-charcoal-600">
          {{fr?'Fin de la session de paiement':'Checkout expires'}} · {{expiryTime}} ({{fr?'heure du Cameroun':'Cameroon time'}})
        </p>
        <p v-if="locked" class="mt-3 text-xs">
          {{ fr ? 'Si vous avez déjà validé le paiement, vérifiez son statut avant de continuer.' : 'If you already approved the payment, check its status before continuing.' }}
        </p>
        <button type="button" :disabled="busy || (method==='card' && !cardEnabled)" @click="pay"
          class="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-turquoise-700 px-4 py-3 font-semibold text-white hover:bg-turquoise-800 disabled:opacity-60">
          <LockKeyhole :size="16" aria-hidden="true" />
          <span v-if="busy">{{ fr ? 'Ouverture…' : 'Opening…' }}</span>
          <span v-else>{{ locked ? (fr ? 'Reprendre' : 'Resume checkout') : (fr ? 'Payer l’acompte' : 'Pay deposit') }} · {{ method === 'card' ? euros : money(booking.deposit_amount, locale) }}</span>
        </button>
        <div class="mt-3 flex flex-wrap justify-between gap-2 text-xs">
          <span>{{ fr ? 'Paiement sécurisé par Bachs' : 'Secure checkout by Bachs' }}</span>
          <button type="button" class="text-turquoise-800 underline" @click="refresh">{{ fr ? 'Vérifier le paiement' : 'Check payment status' }}</button>
        </div>
      </template>
      <p v-if="notice" role="status" class="mt-3 text-charcoal-700">{{ notice }}</p>
    </template>
  </section>
</template>

<script setup>
import { CreditCard, LockKeyhole, Smartphone } from 'lucide-vue-next'
import { cardPrice, currentPayment } from '#shared/utils/deposit.mjs'
import { money } from '~/utils/marketplace'
import { cameroonToday } from '~/utils/stayDates.mjs'

const props = defineProps({ booking: {type:Object,required:true}, host: Boolean })
const emit = defineEmits(['refresh'])
const { locale } = useI18n()
const fr = computed(() => locale.value === 'fr')
const { getClient } = useMarketplaceBooking()
const config = useRuntimeConfig().public
const mode = config.bachsMode
const cardEnabled = String(config.bachsCardsEnabled) === 'true'
const today = cameroonToday()
const labels = {
  due: ['Due','À régler'], starting: ['Checkout started','Paiement initié'],
  pending: ['Awaiting confirmation','En attente de confirmation'], failed: ['Try again','Réessayer'],
  review: ['Under review','En vérification'], paid: ['Deposit paid','Acompte payé'], refunded: ['Refunded','Remboursé']
}
const payment = computed(() => currentPayment(props.booking.marketplace_stay_payments))
const status = computed(() => payment.value?.status || 'due')
const locked = computed(() => ['starting','pending'].includes(status.value))
const expiryTime = computed(() => payment.value?.expires_at && new Intl.DateTimeFormat(fr.value?'fr-FR':'en-GB', {
  timeZone:'Africa/Douala',hour:'2-digit',minute:'2-digit'
}).format(new Date(payment.value.expires_at)))
const paid = computed(() => status.value === 'paid')
const blocked = computed(() => ['review','refunded'].includes(status.value))
const euros = computed(() => {
  const price = cardPrice(props.booking.deposit_amount)
  return price && new Intl.NumberFormat(fr.value ? 'fr-FR' : 'en-IE', {style:'currency', currency:'EUR'}).format(price)
})
const method = ref('mobile_money')
const busy = ref(false)
const notice = ref('')
let timer, handle, disposed = false
watch(payment, p => { if (locked.value) method.value = p.method }, {immediate: true})
function refresh() { emit('refresh') }
function watchPayment() {
  clearInterval(timer)
  refresh()
  let remaining = 12
  timer = setInterval(() => {
    if (--remaining <= 0 || paid.value || blocked.value || status.value === 'failed') clearInterval(timer)
    else refresh()
  }, 5000)
}
function onEvent(event) {
  if (disposed) return
  if (['checkout.completed','checkout.closed','checkout.expired','checkout.error'].includes(event.type)) {
    notice.value = fr.value ? 'Vérification du paiement en cours.' : 'Checking the payment status.'
    watchPayment()
  }
}
async function pay() {
  if (busy.value || paid.value || blocked.value) return
  busy.value = true
  notice.value = ''
  try {
    const { data: { session } } = await getClient().auth.getSession()
    if (!session) throw new Error('Sign in required')
    const checkout = await $fetch('/api/payments/' + props.booking.id, {
      method:'POST', headers:{authorization:'Bearer ' + session.access_token},
      body:{method:method.value,locale:locale.value}, retry:0, timeout:15000
    })
    if (disposed) return
    refresh()
    if (checkout.status === 'rejected') {
      notice.value = fr.value ? 'Mode de paiement indisponible pour ce montant. Essayez un autre mode.' : 'This method is unavailable for the deposit. Try another method.'
    } else if (checkout.status === 'open') {
      const { loadBachs } = await import('@bachs/js')
      const bachs = await loadBachs()
      if (disposed) return
      bachs.Initialize({baseUrl:checkout.origin})
      handle = await bachs.Checkout.open({checkoutUrl:checkout.checkoutUrl,onEvent})
    } else if (checkout.status === 'failed') {
      notice.value = fr.value ? 'La session a expiré. Vous pouvez recommencer.' : 'The session expired. You can try again.'
    } else {
      notice.value = fr.value ? 'Vérification en cours. Ne payez pas à nouveau.' : 'Checking the deposit. Please do not pay again.'
      watchPayment()
    }
  } catch {
    notice.value = fr.value ? 'Impossible d’ouvrir le paiement. Vérifiez le statut avant de réessayer.' : 'Checkout could not open. Check the payment status before retrying.'
    refresh()
  } finally { busy.value = false }
}
onBeforeUnmount(() => { disposed = true; clearInterval(timer); handle?.close() })
</script>

<style scoped>
.method { @apply flex items-center gap-3 rounded-lg border border-cream-200 bg-white p-3 text-sm font-semibold; }
.method.chosen { @apply border-turquoise-700 ring-1 ring-turquoise-700; }
.method input { accent-color: #0F766E; }
.method small { @apply block text-xs text-charcoal-600 font-normal mt-1; }
.method svg { flex-shrink: 0; }
</style>
