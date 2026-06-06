<template>
  <div class="p-6 lg:p-8 max-w-7xl space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="font-serif font-bold text-charcoal-900 text-2xl">Apartments</h1>
        <p class="text-charcoal-400 text-sm mt-1">
          {{ apartments.length }} listing{{ apartments.length !== 1 ? 's' : '' }} total
        </p>
      </div>
      <NuxtLink :to="`${prefix}/dashboard/apartments/new`" class="btn-primary">
        <PlusIcon class="w-4 h-4" />
        Add Apartment
      </NuxtLink>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="dashboard-card p-12 text-center">
      <div class="w-8 h-8 border-2 border-turquoise-500 border-t-transparent rounded-full animate-spin mx-auto" />
      <p class="text-charcoal-400 text-sm mt-3">Loading apartments…</p>
    </div>

    <!-- Error -->
    <div v-else-if="loadError" class="dashboard-card p-8 text-center">
      <AlertCircleIcon class="w-10 h-10 text-red-400 mx-auto mb-3" />
      <p class="text-charcoal-700 font-medium">Failed to load apartments</p>
      <p class="text-charcoal-400 text-sm mt-1">{{ loadError }}</p>
      <button class="btn-secondary mt-4" @click="loadApartments">Try again</button>
    </div>

    <!-- Empty -->
    <div v-else-if="apartments.length === 0" class="dashboard-card p-12 text-center">
      <HomeIcon class="w-12 h-12 text-cream-300 mx-auto mb-4" />
      <p class="font-serif font-semibold text-charcoal-700 text-lg">No apartments yet</p>
      <p class="text-charcoal-400 text-sm mt-1">Create your first apartment listing to get started.</p>
      <NuxtLink :to="`${prefix}/dashboard/apartments/new`" class="btn-primary mt-5 inline-flex">
        <PlusIcon class="w-4 h-4" />
        Add First Apartment
      </NuxtLink>
    </div>

    <!-- Table -->
    <div v-else class="dashboard-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-cream-200 bg-cream-50/60">
              <th class="th">Apartment</th>
              <th class="th hidden md:table-cell">Price / Night</th>
              <th class="th hidden lg:table-cell">Guests / Beds</th>
              <th class="th">Published</th>
              <th class="th hidden sm:table-cell">Order</th>
              <th class="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-cream-100">
            <tr
              v-for="apt in apartments"
              :key="apt.id"
              class="hover:bg-cream-50/50 transition-colors group"
            >
              <!-- Name + thumbnail -->
              <td class="px-5 py-3">
                <div class="flex items-center gap-3">
                  <div class="w-14 h-11 rounded-xl overflow-hidden flex-shrink-0 bg-cream-100">
                    <img
                      v-if="apt.image"
                      :src="apt.image"
                      :alt="apt.name"
                      class="w-full h-full object-cover"
                      @error="(e) => ((e.target as HTMLImageElement).style.display = 'none')"
                    />
                    <div v-else class="w-full h-full flex items-center justify-center">
                      <HomeIcon class="w-5 h-5 text-cream-300" />
                    </div>
                  </div>
                  <div class="min-w-0">
                    <p class="font-medium text-charcoal-800 truncate">{{ apt.name }}</p>
                    <p class="text-xs text-charcoal-400 font-mono">{{ apt.id }}</p>
                  </div>
                </div>
              </td>

              <!-- Price -->
              <td class="px-4 py-3 hidden md:table-cell text-charcoal-700 font-medium">
                {{ formatPrice(apt.price_per_night) }}
                <span class="text-charcoal-400 font-normal text-xs">/night</span>
              </td>

              <!-- Guests / Beds -->
              <td class="px-4 py-3 hidden lg:table-cell">
                <div class="flex items-center gap-3 text-charcoal-500">
                  <span class="flex items-center gap-1">
                    <UsersIcon class="w-3.5 h-3.5" /> {{ apt.max_guests }}
                  </span>
                  <span class="flex items-center gap-1">
                    <BedDoubleIcon class="w-3.5 h-3.5" /> {{ apt.bedroom_count }}
                  </span>
                </div>
              </td>

              <!-- Published toggle -->
              <td class="px-4 py-3">
                <button
                  :disabled="toggling === apt.id"
                  class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus:outline-none disabled:opacity-50"
                  :class="apt.published ? 'bg-turquoise-600' : 'bg-charcoal-300'"
                  :title="apt.published ? 'Click to unpublish' : 'Click to publish'"
                  @click="togglePublished(apt)"
                >
                  <span
                    class="pointer-events-none inline-block h-4 w-4 mt-0.5 rounded-full bg-white shadow transform transition-transform duration-200"
                    :class="apt.published ? 'translate-x-4' : 'translate-x-0.5'"
                  />
                </button>
              </td>

              <!-- Sort order -->
              <td class="px-4 py-3 hidden sm:table-cell">
                <div class="flex items-center gap-0.5">
                  <span class="text-charcoal-500 text-xs w-6 text-center">{{ apt.sort_order ?? '—' }}</span>
                  <div class="flex flex-col gap-0.5 ml-1">
                    <button
                      class="p-0.5 rounded text-charcoal-300 hover:text-turquoise-600 hover:bg-turquoise-50 transition-colors"
                      :disabled="moving === apt.id"
                      @click="moveUp(apt)"
                    >
                      <ChevronUpIcon class="w-3.5 h-3.5" />
                    </button>
                    <button
                      class="p-0.5 rounded text-charcoal-300 hover:text-turquoise-600 hover:bg-turquoise-50 transition-colors"
                      :disabled="moving === apt.id"
                      @click="moveDown(apt)"
                    >
                      <ChevronDownIcon class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </td>

              <!-- Actions -->
              <td class="px-5 py-3">
                <div class="flex items-center justify-end gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
                  <NuxtLink
                    :to="`${prefix}/dashboard/apartments/${apt.id}/edit`"
                    class="p-1.5 rounded-lg text-charcoal-400 hover:bg-turquoise-50 hover:text-turquoise-600 transition-colors"
                    title="Edit"
                  >
                    <PencilIcon class="w-4 h-4" />
                  </NuxtLink>
                  <button
                    class="p-1.5 rounded-lg text-charcoal-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                    title="Delete"
                    @click="confirmDelete(apt)"
                  >
                    <Trash2Icon class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Delete confirmation modal -->
    <Teleport to="body">
      <div
        v-if="deletingApt"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      >
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in">
          <div class="flex items-start gap-4">
            <div class="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <AlertCircleIcon class="w-5 h-5 text-red-500" />
            </div>
            <div class="flex-1">
              <h3 class="font-semibold text-charcoal-900">Delete Apartment</h3>
              <p class="text-charcoal-500 text-sm mt-1 leading-relaxed">
                Are you sure you want to delete <strong>{{ deletingApt.name }}</strong>?
                This action cannot be undone.
              </p>
            </div>
          </div>
          <div class="flex justify-end gap-2 mt-6">
            <button class="btn-secondary" @click="deletingApt = null">Cancel</button>
            <button :disabled="deleting" class="btn-danger" @click="deleteApartment">
              <Loader2Icon v-if="deleting" class="w-4 h-4 animate-spin" />
              <Trash2Icon v-else class="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Toast -->
    <Teleport to="body">
      <Transition name="toast">
        <div
          v-if="toast"
          class="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl text-sm font-medium text-white flex items-center gap-2"
          :class="toast.type === 'error' ? 'bg-red-500' : 'bg-turquoise-600'"
        >
          <CheckCircleIcon v-if="toast.type === 'success'" class="w-4 h-4" />
          <AlertCircleIcon v-else class="w-4 h-4" />
          {{ toast.message }}
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  PlusIcon, PencilIcon, Trash2Icon, HomeIcon, UsersIcon,
  BedDoubleIcon, ChevronUpIcon, ChevronDownIcon, AlertCircleIcon,
  CheckCircleIcon, Loader2Icon,
} from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard', middleware: 'dashboard-auth' })

interface Apartment {
  id: string
  name: string
  name_fr: string
  price_per_night: number | null
  max_guests: number | null
  bedroom_count: number | null
  image: string | null
  published: boolean
  sort_order: number | null
}

const route = useRoute()
const prefix = computed(() => route.path.startsWith('/fr/') ? '/fr' : '/en')
const db = useDashboardSupabase()

const apartments = ref<Apartment[]>([])
const loading = ref(true)
const loadError = ref('')
const toggling = ref<string | null>(null)
const moving = ref<string | null>(null)
const deletingApt = ref<Apartment | null>(null)
const deleting = ref(false)
const toast = ref<{ type: 'success' | 'error', message: string } | null>(null)

let toastTimer: ReturnType<typeof setTimeout> | null = null

function showToast(message: string, type: 'success' | 'error' = 'success') {
  if (toastTimer) clearTimeout(toastTimer)
  toast.value = { type, message }
  toastTimer = setTimeout(() => { toast.value = null }, 3200)
}

function formatPrice(p: number | null) {
  if (!p) return '—'
  return new Intl.NumberFormat('fr-CM', {
    style: 'currency', currency: 'XAF', maximumFractionDigits: 0,
  }).format(p)
}

async function loadApartments() {
  loading.value = true
  loadError.value = ''
  const { data, error } = await db
    .from('apartments')
    .select('id,name,name_fr,price_per_night,max_guests,bedroom_count,image,published,sort_order')
    .order('sort_order', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true })

  loading.value = false
  if (error) { loadError.value = error.message; return }
  apartments.value = data || []
}

async function togglePublished(apt: Apartment) {
  if (toggling.value) return
  toggling.value = apt.id
  const next = !apt.published
  const { error } = await db
    .from('apartments')
    .update({ published: next, updated_at: new Date().toISOString() })
    .eq('id', apt.id)
  toggling.value = null
  if (error) { showToast('Failed to update: ' + error.message, 'error'); return }
  apt.published = next
  showToast(next ? `"${apt.name}" published` : `"${apt.name}" set to draft`)
}

async function moveUp(apt: Apartment) {
  const idx = apartments.value.findIndex(a => a.id === apt.id)
  if (idx <= 0 || moving.value) return
  await swapOrder(apartments.value[idx - 1], apt)
}

async function moveDown(apt: Apartment) {
  const idx = apartments.value.findIndex(a => a.id === apt.id)
  if (idx >= apartments.value.length - 1 || moving.value) return
  await swapOrder(apt, apartments.value[idx + 1])
}

async function swapOrder(upper: Apartment, lower: Apartment) {
  moving.value = lower.id
  const now = new Date().toISOString()
  const upOrder = upper.sort_order ?? 0
  const downOrder = lower.sort_order ?? 0

  // Give them new clean sort values based on index if they don't have one
  const uIdx = apartments.value.indexOf(upper)
  const dIdx = apartments.value.indexOf(lower)

  const newUp = dIdx + 1
  const newDown = uIdx + 1

  await Promise.all([
    db.from('apartments').update({ sort_order: newUp, updated_at: now }).eq('id', upper.id),
    db.from('apartments').update({ sort_order: newDown, updated_at: now }).eq('id', lower.id),
  ])

  // Swap in local array
  apartments.value.splice(uIdx, 1)
  apartments.value.splice(dIdx, 0, upper)
  upper.sort_order = newUp
  lower.sort_order = newDown

  moving.value = null
}

function confirmDelete(apt: Apartment) {
  deletingApt.value = apt
}

async function deleteApartment() {
  if (!deletingApt.value) return
  deleting.value = true
  const { error } = await db.from('apartments').delete().eq('id', deletingApt.value.id)
  deleting.value = false
  if (error) { showToast('Delete failed: ' + error.message, 'error'); return }
  apartments.value = apartments.value.filter(a => a.id !== deletingApt.value!.id)
  showToast(`"${deletingApt.value.name}" deleted`)
  deletingApt.value = null
}

onMounted(() => {
  loadApartments()
})

onUnmounted(() => {
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<style scoped>
.th {
  @apply text-left px-4 py-3 text-[11px] font-semibold text-charcoal-400 uppercase tracking-wider;
}
.toast-enter-active, .toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(8px); }
</style>
