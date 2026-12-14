<template>
  <div class="bg-white rounded-2xl border border-cream-200 shadow-sm p-4 sm:p-6">
    <div class="flex gap-1 sm:gap-2 overflow-x-auto border-b border-cream-200 mb-5" aria-label="Marketplace">
      <button v-for="cat in categories" :key="cat" type="button" :aria-pressed="category === cat" @click="select(cat)"
        class="shrink-0 px-3 sm:px-5 py-3 text-sm font-semibold border-b-2"
        :class="category === cat ? 'border-turquoise-600 text-turquoise-600' : 'border-transparent text-charcoal-500'">
        {{ categoryText[cat][fr ? 1 : 0] }}
      </button>
    </div>
    <form @submit.prevent="search" class="grid grid-cols-2 lg:flex lg:items-end gap-3">
      <label class="col-span-2 lg:flex-[2] min-w-0 text-xs font-semibold text-charcoal-600">
        {{ fr ? 'Ville ou quartier' : 'City or neighbourhood' }}
        <input v-model.trim="form.location" class="market-input" list="market-cities" :placeholder="fr ? 'Ex. Yaoundé, Bastos' : 'e.g. Yaoundé, Bastos'" />
        <datalist id="market-cities"><option v-for="city in cities" :key="city" :value="city" /></datalist>
      </label>
      <template v-if="category === 'stays'">
        <label class="lg:flex-1 min-w-0 text-xs font-semibold text-charcoal-600">{{ fr ? 'Arrivée' : 'Check-in' }}<input v-model="form.checkin" :min="today" type="date" class="market-input" /></label>
        <label class="lg:flex-1 min-w-0 text-xs font-semibold text-charcoal-600">{{ fr ? 'Départ' : 'Check-out' }}<input v-model="form.checkout" :min="nextDate(form.checkin)||nextDate(today)" type="date" class="market-input" /></label>
        <label class="lg:w-24 text-xs font-semibold text-charcoal-600">{{ fr ? 'Voyageurs' : 'Guests' }}<input v-model="form.guests" type="number" min="1" max="200" step="1" class="market-input" /></label>
      </template>
      <template v-else>
        <label class="lg:flex-1 min-w-0 text-xs font-semibold text-charcoal-600">{{ fr ? 'Type de bien' : 'Property type' }}
          <select v-model="form.type" class="market-input"><option value="">{{ fr ? 'Tous' : 'Any' }}</option><option v-for="row in types[category]" :key="row[0]" :value="row[0]">{{ row[fr ? 2 : 1] }}</option></select>
        </label>
        <label v-if="category === 'land'" class="lg:w-32 text-xs font-semibold text-charcoal-600">{{ fr ? 'Surface min. (m²)' : 'Min. area (m²)' }}<input v-model="form.minArea" type="number" min="0" class="market-input" placeholder="m²" /></label>
        <label v-else class="lg:w-32 text-xs font-semibold text-charcoal-600">{{ fr ? 'Prix min.' : 'Min. price' }}<input v-model="form.minPrice" type="number" min="0" class="market-input" placeholder="FCFA" /></label>
        <label class="lg:w-36 text-xs font-semibold text-charcoal-600">{{ fr ? 'Budget max.' : 'Max. budget' }}<input v-model="form.maxPrice" type="number" min="0" class="market-input" placeholder="FCFA" /></label>
      </template>
      <button class="col-span-2 bg-turquoise-600 text-white font-semibold rounded-lg px-7 py-3 hover:bg-turquoise-700">{{ fr ? 'Rechercher' : 'Search' }}</button>
    </form>
    <p v-if="error" role="alert" class="mt-3 text-sm text-red-700">{{ error }}</p>
  </div>
</template>
<script setup>
import { categories, cities, categoryText, types } from '~/utils/marketplace'
import {cameroonToday,nextDate,validStay} from '~/utils/stayDates.mjs'
const props = defineProps({ initialCategory: { type: String, default: 'stays' } })
const { locale } = useI18n()
const fr = computed(() => locale.value === 'fr')
const route = useRoute()
const category = ref(props.initialCategory)
const form = reactive({ location:'', type:'', minPrice:'', maxPrice:'', minArea:'', checkin:'', checkout:'', guests:'' })
const error = ref('')
const today=cameroonToday()
function load() {
  category.value = props.initialCategory
  for (const key of Object.keys(form)) form[key] = typeof route.query[key] === 'string' ? route.query[key] : ''
}
watch(() => [props.initialCategory, route.fullPath], load, { immediate:true })
function select(cat) {
  category.value = cat
  for (const key of ['type','minPrice','maxPrice','minArea','checkin','checkout','guests']) form[key] = ''
  error.value = ''
}
async function search() {
  error.value = ''
  if (category.value === 'stays' && ((!!form.checkin !== !!form.checkout) || (form.checkin && !validStay(form.checkin,form.checkout,form.guests||1,{today})))) {
    error.value = fr.value ? 'Choisissez une date de départ après l’arrivée.' : 'Choose valid future dates, with check-out after check-in (maximum 365 nights).'
    return
  }
  if (category.value !== 'stays' && form.minPrice !== '' && form.maxPrice !== '' && Number(form.minPrice) > Number(form.maxPrice)) {
    error.value = fr.value ? 'Le budget maximum doit dépasser le prix minimum.' : 'Maximum budget must not be below minimum price.'
    return
  }
  const allowed = category.value === 'stays' ? ['location','checkin','checkout','guests'] : category.value === 'land' ? ['location','type','minArea','maxPrice'] : ['location','type','minPrice','maxPrice']
  const query = Object.fromEntries(allowed.filter(k => form[k] !== '').map(k => [k, String(form[k])]))
  await navigateTo({ path: '/' + locale.value + '/marketplace/' + category.value, query })
}
</script>
<style scoped>
.market-input { @apply block w-full mt-1.5 rounded-lg border border-cream-200 bg-white px-3 py-3 text-sm text-charcoal-800 outline-none focus:border-turquoise-500; }
</style>
