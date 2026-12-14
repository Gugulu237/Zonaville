<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[55] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        @click.self="$emit('close')"
      >
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div class="bg-turquoise-600 px-6 py-5 rounded-t-2xl flex items-center justify-between gap-4">
            <h3 class="font-serif text-xl text-cream-50 font-semibold">{{ t('booking.title') }}</h3>
            <button type="button" class="text-white text-2xl leading-none p-2" :aria-label="locale === 'fr' ? 'Fermer' : 'Close'" @click="$emit('close')">×</button>
          </div>

          <form @submit.prevent="submitBooking" class="p-6 space-y-5">
            <div>
              <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ t('booking.name') }}</label>
              <input v-model="form.name" type="text" required class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300" />
            </div>
            <div>
              <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ t('booking.email') }}</label>
              <input v-model="form.email" type="email" required class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300" />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ t('booking.checkin') }}</label>
                <input v-model="form.checkin" type="date" required :min="today" class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300" />
              </div>
              <div>
                <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ t('booking.checkout') }}</label>
                <input v-model="form.checkout" type="date" required :min="minCheckout" class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300" />
              </div>
            </div>
            <div>
              <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ t('booking.apartment') }}</label>
              <p v-if="apartmentName" class="p-3 border border-cream-200 rounded-xl text-sm">{{ apartmentName }}</p>
              <select v-else v-model="form.apartment" required class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300">
                <option value="">--</option>
                <option value="full_option">{{ t('apartments_list.full_option.name') }}</option>
                <option value="furnished_2br">{{ t('apartments_list.furnished_2br.name') }}</option>
                <option value="classic_1br">{{ t('apartments_list.classic_1br.name') }}</option>
                <option value="one_br">{{ t('apartments_list.one_br.name') }}</option>
                <option value="classic_modern">{{ t('apartments_list.classic_modern.name') }}</option>
              </select>
            </div>
            <div>
              <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ locale === 'fr' ? 'Voyageurs' : 'Guests' }}
                <input v-model.number="form.guests" type="number" min="1" :max="maxGuests" step="1" required class="block w-full border border-cream-200 rounded-xl px-4 py-3 text-sm mt-1.5" />
              </label>
            </div>
            <div>
              <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ t('booking.message') }}</label>
              <textarea v-model="form.message" rows="3" class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300 resize-none"></textarea>
            </div>
            <p v-if="validationError" role="alert" class="text-sm text-red-700">{{ validationError }}</p>
            <button type="submit" class="btn-glow w-full bg-turquoise-500 text-cream-50 py-3.5 rounded-full text-sm font-semibold tracking-wider uppercase hover:bg-turquoise-600 transition-all duration-300">
              {{ locale === 'fr' ? 'Ouvrir la demande par e-mail' : 'Open email request' }}
            </button>
            <Transition name="fade-up">
              <div v-if="submitted" class="text-center py-4 bg-forest-500/10 rounded-xl border border-forest-500/20">
                <svg class="w-10 h-10 text-forest-500 mx-auto mb-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p class="text-forest-600 font-semibold text-sm">{{ locale === 'fr' ? 'Envoyez le brouillon dans votre application e-mail. La réservation reste à confirmer.' : 'Send the draft in your email app. Your booking is not confirmed yet.' }}</p>
              </div>
            </Transition>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { cameroonToday, nextDate, validStay } from '~/utils/stayDates.mjs'

const { t, locale } = useI18n()

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  preselectedApartment: { type: String, default: '' },
  apartmentName: { type: String, default: '' },
  initialCheckin: { type: String, default: '' },
  initialCheckout: { type: String, default: '' },
  initialGuests: { type: Number, default: 1 },
  maxGuests: { type: Number, default: 200 }
})

const emit = defineEmits(['close'])

const form = reactive({
  name: '',
  email: '',
  checkin: props.initialCheckin,
  checkout: props.initialCheckout,
  guests: props.initialGuests,
  apartment: props.preselectedApartment,
  message: ''
})

const submitted = ref(false)
const validationError = ref('')

const today = computed(() => cameroonToday())

const minCheckout = computed(() => {
  if (!form.checkin) return today.value
  return nextDate(form.checkin) || today.value
})

watch(() => props.isOpen, (open) => {
  if (!open) return
  form.apartment = props.preselectedApartment
  form.checkin = props.initialCheckin
  form.checkout = props.initialCheckout
  form.guests = props.initialGuests
  submitted.value = false
  validationError.value = ''
})
watch(() => props.preselectedApartment, (val) => { form.apartment = val })

watch(() => form.checkin, () => {
  if (form.checkout && form.checkout < minCheckout.value) form.checkout = ''
})

function submitBooking() {
  if (!validStay(form.checkin, form.checkout, form.guests, {maxGuests:props.maxGuests})) {
    validationError.value = locale.value === 'fr' ? 'Vérifiez vos dates et le nombre de voyageurs.' : 'Check your dates and guest count.'
    return
  }
  validationError.value = ''
  const apartmentName = props.apartmentName || t(`apartments_list.${form.apartment}.name`)
  const subject = encodeURIComponent(`Booking Request – ${apartmentName}`)
  const body = encodeURIComponent(
`Hello Zonaville Team,

I would like to make a booking request. Here are my details:

Name: ${form.name}
Email: ${form.email}
Apartment: ${apartmentName}
Check-in Date: ${form.checkin}
Check-out Date: ${form.checkout}
Guests: ${form.guests}${form.message ? `\n\nAdditional Message:\n${form.message}` : ''}

Please confirm availability and next steps.

Thank you,
${form.name}`
  )
  if (import.meta.client) {
    window.location.href = `mailto:booking@zonaville.com?subject=${subject}&body=${body}`
  }
  submitted.value = true
  // A mailto link opens a draft; it does not send an email or confirm a reservation.
}
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.3s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.fade-up-enter-active, .fade-up-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.fade-up-enter-from { opacity: 0; transform: translateY(10px); }
.fade-up-leave-to { opacity: 0; }
</style>
