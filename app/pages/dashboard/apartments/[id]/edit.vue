<template>
  <!-- Loading -->
  <div v-if="loading" class="p-8 flex items-center gap-3 text-charcoal-400 font-sans">
    <div class="w-5 h-5 border-2 border-turquoise-500 border-t-transparent rounded-full animate-spin" />
    Loading apartment…
  </div>

  <!-- Not found -->
  <div v-else-if="!apartment" class="p-8 font-sans">
    <div class="bg-white rounded-2xl border border-cream-200 p-12 text-center max-w-md">
      <AlertCircleIcon class="w-10 h-10 text-red-400 mx-auto mb-3" />
      <p class="font-serif font-semibold text-charcoal-800">Apartment not found</p>
      <p class="text-charcoal-400 text-sm mt-1">ID: {{ route.params.id }}</p>
      <NuxtLink :to="`${prefix}/dashboard/apartments`" class="btn-secondary mt-4 inline-flex">
        <ArrowLeftIcon class="w-4 h-4" />
        Back to list
      </NuxtLink>
    </div>
  </div>

  <!-- Form -->
  <DashboardApartmentForm
    v-else
    :initial-data="apartment"
    :is-edit="true"
    @saved="onSaved"
    @cancelled="goBack"
  />

  <!-- Toast -->
  <Teleport to="body">
    <Transition name="toast">
      <div
        v-if="toast"
        class="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl text-sm font-medium
               text-white bg-turquoise-600 flex items-center gap-2"
      >
        <CheckCircleIcon class="w-4 h-4" />
        {{ toast }}
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, AlertCircleIcon, CheckCircleIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard', middleware: 'dashboard-auth' })

const route = useRoute()
const db = useDashboardSupabase()

const prefix = computed(() => route.path.startsWith('/fr/') ? '/fr' : '/en')

const apartment = ref<any>(null)
const loading = ref(true)
const toast = ref('')

function goBack() {
  navigateTo(`${prefix.value}/dashboard/apartments`)
}

async function loadApartment() {
  const id = route.params.id as string
  const { data, error } = await db
    .from('apartments')
    .select('*')
    .eq('id', id)
    .single()

  loading.value = false
  if (error || !data) return
  apartment.value = {
    ...data,
    amenities: data.amenities || [],
    amenities_fr: data.amenities_fr || [],
    images: data.images || [],
    specs: data.specs || [],
    airbnb_link: data.airbnb_link || '',
    image: data.image || '',
  }
}

function onSaved(data: { name: string }) {
  toast.value = `"${data.name}" saved successfully!`
  setTimeout(() => { toast.value = '' }, 3200)
}

onMounted(() => {
  loadApartment()
})
</script>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(8px); }
</style>
