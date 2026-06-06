<template>
  <div>
    <section class="relative h-[50vh] min-h-[300px] flex items-center justify-center overflow-hidden">
      <div class="absolute inset-0 bg-cover bg-center ken-burns-slide" style="background-image: url('/hero4.jpg')"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/50"></div>
      <div class="relative z-10 text-center px-6">
        <h1 class="font-serif text-4xl sm:text-5xl text-white font-bold mb-4">{{ t('contact.title') }}</h1>
        <p class="text-cream-200 text-lg">{{ t('contact.subtitle') }}</p>
      </div>
    </section>

    <section class="py-20 sm:py-28 bg-cream-50">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <!-- Contact Info -->
          <div v-reveal>
            <h2 class="font-serif text-3xl text-charcoal-800 font-bold mb-8">
              {{ locale === 'fr' ? 'Informations de Contact' : 'Contact Information' }}
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6">
              <a href="tel:+237670022105" class="flex items-center gap-6 p-6 bg-white rounded-3xl border border-cream-200 shadow-sm hover:shadow-xl transition-all duration-500 group contact-card-glow">
                <div class="w-16 h-16 rounded-full bg-forest-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-forest-500/30 group-hover:scale-110 transition-transform duration-500 pulse-glow">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-charcoal-700 font-bold text-xl mb-0.5">{{ t('contact.call_us') }}</h3>
                  <p class="text-charcoal-400 text-sm font-medium">{{ t('contact.available_247') }}</p>
                </div>
              </a>

              <div class="flex items-center gap-6 p-6 bg-white rounded-3xl border border-cream-200 shadow-sm hover:shadow-xl transition-all duration-500 group contact-card-glow">
                <div class="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-red-500/30 group-hover:scale-110 transition-transform duration-500 pulse-glow">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-charcoal-700 font-bold text-lg mb-0.5">{{ locale === 'fr' ? 'Adresse' : 'Address' }}</h3>
                  <p class="text-charcoal-500 text-sm whitespace-pre-line leading-relaxed">{{ t('contact.address') }}</p>
                </div>
              </div>

              <a href="mailto:booking@zonaville.com" class="flex items-center gap-6 p-6 bg-white rounded-3xl border border-cream-200 shadow-sm hover:shadow-xl transition-all duration-500 group contact-card-glow">
                <div class="w-16 h-16 rounded-full bg-turquoise-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-turquoise-500/30 group-hover:scale-110 transition-transform duration-500 pulse-glow">
                  <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-charcoal-700 font-bold text-lg mb-0.5">{{ t('contact.email_direct') }}</h3>
                  <p class="text-charcoal-400 text-sm font-medium">{{ t('contact.email_label') }}</p>
                </div>
              </a>

              <a href="https://www.airbnb.ca/p/zonaville" target="_blank" rel="noopener" class="flex items-center gap-6 p-6 bg-white rounded-3xl border border-cream-200 shadow-sm hover:shadow-xl transition-all duration-500 group contact-card-glow cursor-pointer active:scale-95">
                <div class="w-16 h-16 rounded-full overflow-hidden flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-500 ring-2 ring-[#FF385C]/20">
                  <img src="/testimonials zonaville.jpg" alt="Zonaville Testimonials" class="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 class="text-charcoal-700 font-bold text-lg mb-0.5">{{ t('contact.testimonials') }}</h3>
                  <p class="text-charcoal-400 text-sm leading-tight">{{ t('contact.airbnb_desc') }}</p>
                </div>
              </a>

              <a href="https://wa.me/237670022105" target="_blank" rel="noopener" class="btn-glow flex items-center justify-center gap-4 bg-forest-500 text-cream-50 px-10 py-5 rounded-full text-base font-bold tracking-[0.2em] uppercase hover:bg-forest-600 transition-all duration-500 shadow-2xl shadow-forest-500/20 active:scale-95">
                <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {{ t('contact.whatsapp') }}
              </a>
            </div>
          </div>

          <!-- Booking Form -->
          <div v-reveal>
            <div class="bg-white rounded-2xl shadow-lg p-8 border border-cream-200">
              <h2 class="font-serif text-2xl text-charcoal-800 font-semibold mb-6">{{ t('booking.title') }}</h2>
              <form @submit.prevent="submitForm" class="space-y-5">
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
                  <select v-model="form.apartment" required class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300">
                    <option value="">--</option>
                    <option value="full_option">{{ t('apartments_list.full_option.name') }}</option>
                    <option value="furnished_2br">{{ t('apartments_list.furnished_2br.name') }}</option>
                    <option value="classic_1br">{{ t('apartments_list.classic_1br.name') }}</option>
                    <option value="one_br">{{ t('apartments_list.one_br.name') }}</option>
                    <option value="classic_modern">{{ t('apartments_list.classic_modern.name') }}</option>
                  </select>
                </div>
                <div>
                  <label class="block text-charcoal-600 text-sm font-medium mb-1.5">{{ t('booking.message') }}</label>
                  <textarea v-model="form.message" rows="3" class="w-full border border-cream-200 rounded-xl px-4 py-3 text-sm text-charcoal-700 bg-cream-50 focus:outline-none focus:border-turquoise-400 focus:ring-2 focus:ring-turquoise-400/20 transition-all duration-300 resize-none"></textarea>
                </div>
                <button type="submit" class="btn-glow w-full bg-[#0D9488] text-white py-4 rounded-full text-sm font-black tracking-[0.2em] uppercase hover:bg-teal-700 hover:shadow-2xl hover:shadow-teal-500/40 transition-all duration-500">
                  {{ t('booking.submit') }}
                </button>
                <Transition name="fade-up">
                  <div v-if="submitted" class="text-center py-4 bg-forest-500/10 rounded-xl border border-forest-500/20">
                    <svg class="w-10 h-10 text-forest-500 mx-auto mb-2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p class="text-forest-600 font-semibold text-sm">{{ t('booking.success') }}</p>
                  </div>
                </Transition>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'

const { t, locale } = useI18n()

useHead({
  title: 'Contact | Zonaville — Furnished Apartments Yaoundé',
  meta: [
    { name: 'description', content: 'Contact Zonaville to book a furnished apartment in Yaoundé, Cameroon. WhatsApp, email, or fill our booking form.' },
    { property: 'og:title', content: 'Contact | Zonaville — Furnished Apartments Yaoundé' },
    { property: 'og:description', content: 'Contact Zonaville to book a furnished apartment in Yaoundé, Cameroon. WhatsApp, email, or fill our booking form.' },
    { property: 'og:url', content: 'https://zonaville.com/en/contact' },
    { name: 'twitter:title', content: 'Contact | Zonaville — Furnished Apartments Yaoundé' },
    { name: 'twitter:description', content: 'Contact Zonaville to book a furnished apartment in Yaoundé, Cameroon. WhatsApp, email, or fill our booking form.' }
  ]
})

const form = reactive({ name: '', email: '', checkin: '', checkout: '', apartment: '', message: '' })
const submitted = ref(false)

const today = computed(() => new Date().toISOString().split('T')[0])

const minCheckout = computed(() => {
  if (!form.checkin) return today.value
  const d = new Date(form.checkin)
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
})

watch(() => form.checkin, () => {
  if (form.checkout && form.checkout < minCheckout.value) form.checkout = ''
})

function submitForm() {
  const apartmentName = t(`apartments_list.${form.apartment}.name`)
  const subject = encodeURIComponent(`Booking Request – ${apartmentName}`)
  const body = encodeURIComponent(
`Hello Zonaville Team,

I would like to make a booking request. Here are my details:

Name: ${form.name}
Email: ${form.email}
Apartment: ${apartmentName}
Check-in Date: ${form.checkin}
Check-out Date: ${form.checkout}${form.message ? `\n\nAdditional Message:\n${form.message}` : ''}

Please confirm availability and next steps.

Thank you,
${form.name}`
  )
  if (import.meta.client) {
    window.location.href = `mailto:booking@zonaville.com?subject=${subject}&body=${body}`
  }
  submitted.value = true
  setTimeout(() => {
    submitted.value = false
    Object.assign(form, { name: '', email: '', checkin: '', checkout: '', apartment: '', message: '' })
  }, 3000)
}
</script>

<style scoped>
.fade-up-enter-active, .fade-up-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.fade-up-enter-from { opacity: 0; transform: translateY(10px); }
.fade-up-leave-to { opacity: 0; }
</style>
