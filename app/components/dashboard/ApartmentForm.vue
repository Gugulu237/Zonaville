<template>
  <div class="p-6 lg:p-8 max-w-5xl space-y-6">
    <!-- Header -->
    <div class="flex items-center gap-4">
      <button
        type="button"
        class="p-2 rounded-xl hover:bg-white border border-cream-200 text-charcoal-500 hover:text-charcoal-700 transition-colors"
        @click="$emit('cancelled')"
      >
        <ArrowLeftIcon class="w-5 h-5" />
      </button>
      <div class="flex-1">
        <h1 class="font-serif font-bold text-charcoal-900 text-2xl">
          {{ isEdit ? 'Edit Apartment' : 'New Apartment' }}
        </h1>
        <p v-if="isEdit" class="text-charcoal-400 text-sm font-mono mt-0.5">{{ form.id }}</p>
      </div>
      <!-- Published toggle + Save -->
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="flex items-center gap-2 text-sm px-3 py-2 rounded-xl font-medium border transition-all"
          :class="form.published
            ? 'bg-turquoise-50 text-turquoise-700 border-turquoise-200'
            : 'bg-cream-50 text-charcoal-500 border-cream-200 hover:border-cream-300'"
          @click="form.published = !form.published"
        >
          <EyeIcon v-if="form.published" class="w-4 h-4" />
          <EyeOffIcon v-else class="w-4 h-4" />
          {{ form.published ? 'Published' : 'Draft' }}
        </button>
        <button
          type="button"
          :disabled="saving"
          class="btn-primary min-w-[110px] justify-center"
          @click="handleSave"
        >
          <Loader2Icon v-if="saving" class="w-4 h-4 animate-spin" />
          <SaveIcon v-else class="w-4 h-4" />
          {{ saving ? 'Saving…' : 'Save' }}
        </button>
      </div>
    </div>

    <!-- Error banner -->
    <div
      v-if="saveError"
      class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2"
    >
      <AlertCircleIcon class="w-4 h-4 mt-0.5 flex-shrink-0" />
      {{ saveError }}
    </div>

    <!-- ─── SECTION 1: Identity ─── -->
    <div class="form-section">
      <h2 class="section-title">Identity</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label class="form-label">
            Slug / ID *
            <span v-if="!isEdit" class="normal-case font-normal text-charcoal-300 ml-1">(URL identifier)</span>
          </label>
          <input
            v-model="form.id"
            class="form-input font-mono"
            placeholder="furnished_2br"
            :disabled="isEdit"
            :class="{ 'opacity-50 cursor-not-allowed': isEdit }"
            @input="idManuallyEdited = true"
          />
        </div>
        <div>
          <label class="form-label">Sort Order</label>
          <input v-model.number="form.sort_order" type="number" class="form-input" placeholder="1" />
        </div>
        <div>
          <label class="form-label">Airbnb Link</label>
          <input v-model="form.airbnb_link" class="form-input" placeholder="https://airbnb.com/rooms/…" />
        </div>
      </div>
    </div>

    <!-- ─── SECTION 2: Bilingual Names & Labels ─── -->
    <div class="form-section">
      <h2 class="section-title">
        <GlobeIcon class="w-4 h-4 inline mr-1.5 text-turquoise-600" />
        Names &amp; Display Labels
      </h2>

      <DashboardBilingual label="Apartment Name *" :required="true">
        <template #en>
          <input
            v-model="form.name"
            class="form-input"
            placeholder="Full Option Apartment"
            @input="autoSlug"
          />
        </template>
        <template #fr>
          <input v-model="form.name_fr" class="form-input" placeholder="Appartement Full Option" />
        </template>
      </DashboardBilingual>

      <DashboardBilingual label="Price Label">
        <template #en>
          <input v-model="form.price_label" class="form-input" placeholder="40,000 FCFA / night" />
        </template>
        <template #fr>
          <input v-model="form.price_label_fr" class="form-input" placeholder="40 000 FCFA / nuit" />
        </template>
      </DashboardBilingual>

      <DashboardBilingual label="Guests Label">
        <template #en>
          <input v-model="form.guests_label" class="form-input" placeholder="Up to 4 guests" />
        </template>
        <template #fr>
          <input v-model="form.guests_label_fr" class="form-input" placeholder="Jusqu'à 4 personnes" />
        </template>
      </DashboardBilingual>

      <DashboardBilingual label="Bedrooms Label">
        <template #en>
          <input v-model="form.bedrooms_label" class="form-input" placeholder="2 bedrooms" />
        </template>
        <template #fr>
          <input v-model="form.bedrooms_label_fr" class="form-input" placeholder="2 chambres" />
        </template>
      </DashboardBilingual>
    </div>

    <!-- ─── SECTION 3: Core Details ─── -->
    <div class="form-section">
      <h2 class="section-title">Core Details</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label class="form-label">Location</label>
          <input v-model="form.location" class="form-input" placeholder="Nsimeyong, Yaoundé" />
        </div>
        <div>
          <label class="form-label">Price per Night (FCFA)</label>
          <input v-model.number="form.price_per_night" type="number" class="form-input" placeholder="40000" />
        </div>
        <div>
          <label class="form-label">Max Guests</label>
          <input v-model.number="form.max_guests" type="number" class="form-input" placeholder="4" />
        </div>
        <div>
          <label class="form-label">Bedroom Count</label>
          <input v-model.number="form.bedroom_count" type="number" class="form-input" placeholder="2" />
        </div>
      </div>
    </div>

    <!-- ─── SECTION 4: Descriptions ─── -->
    <div class="form-section">
      <h2 class="section-title">
        <GlobeIcon class="w-4 h-4 inline mr-1.5 text-turquoise-600" />
        Description
      </h2>
      <DashboardBilingual label="Description">
        <template #en>
          <textarea
            v-model="form.description"
            class="form-input resize-y"
            rows="7"
            placeholder="Full description in English. Separate paragraphs with a blank line."
          />
        </template>
        <template #fr>
          <textarea
            v-model="form.description_fr"
            class="form-input resize-y"
            rows="7"
            placeholder="Description complète en français. Séparez les paragraphes par une ligne vide."
          />
        </template>
      </DashboardBilingual>
    </div>

    <!-- ─── SECTION 5: Guest Access ─── -->
    <div class="form-section">
      <h2 class="section-title">
        <GlobeIcon class="w-4 h-4 inline mr-1.5 text-turquoise-600" />
        Guest Access
      </h2>
      <DashboardBilingual label="Access Details">
        <template #en>
          <textarea
            v-model="form.access"
            class="form-input resize-y"
            rows="4"
            placeholder="What guests can access (facilities, common areas, etc.)"
          />
        </template>
        <template #fr>
          <textarea
            v-model="form.access_fr"
            class="form-input resize-y"
            rows="4"
            placeholder="Ce à quoi les voyageurs ont accès (équipements, espaces communs, etc.)"
          />
        </template>
      </DashboardBilingual>
    </div>

    <!-- ─── SECTION 6: Amenities ─── -->
    <div class="form-section">
      <h2 class="section-title">Amenities</h2>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label class="form-label">
            <span class="lang-badge lang-en">EN</span>
            English Amenities
          </label>
          <DashboardChipInput v-model="form.amenities" placeholder="Add amenity (e.g. WiFi)…" />
        </div>
        <div>
          <label class="form-label">
            <span class="lang-badge lang-fr">FR</span>
            French Amenities
          </label>
          <DashboardChipInput v-model="form.amenities_fr" placeholder="Ajouter (ex. WiFi)…" />
        </div>
      </div>
    </div>

    <!-- ─── SECTION 7: Specs ─── -->
    <div class="form-section">
      <h2 class="section-title">Specs / Highlights</h2>
      <p class="text-charcoal-400 text-xs mb-4">
        Display cards on the apartment page (e.g. "01 Bedroom", "4 Guests").
      </p>

      <div class="space-y-2">
        <!-- Header row -->
        <div class="grid grid-cols-[80px_1fr_1fr_32px] gap-2 text-[11px] font-semibold text-charcoal-400 uppercase tracking-wider px-1">
          <span>Count</span>
          <span class="flex items-center gap-1"><span class="lang-badge lang-en">EN</span> Label</span>
          <span class="flex items-center gap-1"><span class="lang-badge lang-fr">FR</span> Label</span>
          <span></span>
        </div>

        <div v-for="(spec, i) in form.specs" :key="i" class="grid grid-cols-[80px_1fr_1fr_32px] gap-2 items-center">
          <input v-model="spec.count" class="form-input text-center font-mono" placeholder="01" />
          <input v-model="spec.label" class="form-input" placeholder="Bedroom" />
          <input v-model="spec.label_fr" class="form-input" placeholder="Chambre" />
          <button
            type="button"
            class="w-8 h-8 rounded-lg flex items-center justify-center text-charcoal-300 hover:text-red-500 hover:bg-red-50 transition-colors"
            @click="removeSpec(i)"
          >
            <XIcon class="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          class="flex items-center gap-2 text-sm text-turquoise-600 hover:text-turquoise-700 font-medium mt-2 transition-colors"
          @click="addSpec"
        >
          <PlusIcon class="w-4 h-4" />
          Add spec row
        </button>
      </div>
    </div>

    <!-- ─── SECTION 8: Images ─── -->
    <div class="form-section">
      <h2 class="section-title">
        <ImageIcon class="w-4 h-4 inline mr-1.5 text-turquoise-600" />
        Images
      </h2>

      <!-- Main image -->
      <div>
        <label class="form-label">Main Thumbnail URL</label>
        <input v-model="form.image" class="form-input" placeholder="https://…" />
        <div v-if="form.image" class="mt-3 h-44 rounded-2xl overflow-hidden bg-cream-100 border border-cream-200">
          <img
            :src="form.image"
            alt="Thumbnail preview"
            class="w-full h-full object-cover"
            @error="(e) => ((e.target as HTMLImageElement).style.opacity = '0.2')"
          />
        </div>
      </div>

      <!-- Gallery images -->
      <div class="mt-5">
        <label class="form-label">Gallery Images</label>
        <DashboardChipInput
          v-model="form.images"
          placeholder="Paste image URL and press Enter…"
          :show-chips-as-images="true"
        />
      </div>
    </div>

    <!-- Bottom save bar -->
    <div class="sticky bottom-4 z-10">
      <div class="bg-white border border-cream-200 rounded-2xl shadow-lg px-5 py-3 flex items-center justify-between">
        <p class="text-charcoal-400 text-sm">
          {{ isEdit ? 'Editing apartment' : 'Creating new apartment' }}
          <span v-if="form.id" class="text-charcoal-500 font-mono ml-1">{{ form.id }}</span>
        </p>
        <div class="flex gap-2">
          <button type="button" class="btn-secondary" @click="$emit('cancelled')">Cancel</button>
          <button
            type="button"
            :disabled="saving"
            class="btn-primary min-w-[110px] justify-center"
            @click="handleSave"
          >
            <Loader2Icon v-if="saving" class="w-4 h-4 animate-spin" />
            <SaveIcon v-else class="w-4 h-4" />
            {{ saving ? 'Saving…' : 'Save Apartment' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ArrowLeftIcon, SaveIcon, EyeIcon, EyeOffIcon, GlobeIcon,
  ImageIcon, PlusIcon, XIcon, Loader2Icon, AlertCircleIcon,
} from 'lucide-vue-next'

interface Spec { count: string; label: string; label_fr: string }

interface ApartmentData {
  id: string
  name: string
  name_fr: string
  location: string
  price_per_night: number | null
  price_label: string
  price_label_fr: string
  description: string
  description_fr: string
  access: string
  access_fr: string
  max_guests: number | null
  guests_label: string
  guests_label_fr: string
  bedroom_count: number | null
  bedrooms_label: string
  bedrooms_label_fr: string
  amenities: string[]
  amenities_fr: string[]
  specs: Spec[]
  image: string
  images: string[]
  airbnb_link: string
  sort_order: number | null
  published: boolean
}

const props = defineProps<{
  initialData?: ApartmentData | null
  isEdit?: boolean
}>()

const emit = defineEmits<{
  saved: [data: ApartmentData]
  cancelled: []
}>()

const db = useDashboardSupabase()

const saving = ref(false)
const saveError = ref('')
const idManuallyEdited = ref(false)

const form = reactive<ApartmentData>({
  id: '',
  name: '',
  name_fr: '',
  location: '',
  price_per_night: null,
  price_label: '',
  price_label_fr: '',
  description: '',
  description_fr: '',
  access: '',
  access_fr: '',
  max_guests: null,
  guests_label: '',
  guests_label_fr: '',
  bedroom_count: null,
  bedrooms_label: '',
  bedrooms_label_fr: '',
  amenities: [],
  amenities_fr: [],
  specs: [],
  image: '',
  images: [],
  airbnb_link: '',
  sort_order: null,
  published: false,
})

// Populate form from initialData
watchEffect(() => {
  if (props.initialData) {
    Object.assign(form, {
      ...props.initialData,
      amenities: [...(props.initialData.amenities || [])],
      amenities_fr: [...(props.initialData.amenities_fr || [])],
      images: [...(props.initialData.images || [])],
      specs: (props.initialData.specs || []).map((s: Spec) => ({ ...s })),
    })
    idManuallyEdited.value = true
  }
})

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s_]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .substring(0, 60)
}

function autoSlug() {
  if (!props.isEdit && !idManuallyEdited.value) {
    form.id = slugify(form.name)
  }
}

function addSpec() {
  form.specs.push({ count: '', label: '', label_fr: '' })
}

function removeSpec(i: number) {
  form.specs.splice(i, 1)
}

async function handleSave() {
  saveError.value = ''

  if (!form.id.trim()) { saveError.value = 'Slug / ID is required.'; return }
  if (!form.name.trim()) { saveError.value = 'English name is required.'; return }

  saving.value = true

  const payload = {
    id: form.id.trim(),
    name: form.name.trim(),
    name_fr: form.name_fr.trim(),
    location: form.location.trim(),
    price_per_night: form.price_per_night,
    price_label: form.price_label.trim(),
    price_label_fr: form.price_label_fr.trim(),
    description: form.description.trim(),
    description_fr: form.description_fr.trim(),
    access: form.access.trim(),
    access_fr: form.access_fr.trim(),
    max_guests: form.max_guests,
    guests_label: form.guests_label.trim(),
    guests_label_fr: form.guests_label_fr.trim(),
    bedroom_count: form.bedroom_count,
    bedrooms_label: form.bedrooms_label.trim(),
    bedrooms_label_fr: form.bedrooms_label_fr.trim(),
    amenities: form.amenities,
    amenities_fr: form.amenities_fr,
    specs: form.specs.filter(s => s.label || s.count),
    image: form.image.trim(),
    images: form.images,
    airbnb_link: form.airbnb_link.trim() || null,
    sort_order: form.sort_order,
    published: form.published,
    updated_at: new Date().toISOString(),
  }

  let error: { message: string } | null = null

  if (props.isEdit) {
    const res = await db.from('apartments').update(payload).eq('id', form.id)
    error = res.error
  } else {
    const res = await db.from('apartments').insert({
      ...payload,
      created_at: new Date().toISOString(),
    })
    error = res.error
  }

  saving.value = false

  if (error) {
    saveError.value = error.message
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  emit('saved', { ...form })
}
</script>

<style scoped>
.form-section {
  background: white;
  border-radius: 1rem;
  border: 1px solid #F5EDDB;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.section-title {
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 600;
  color: #1F1F1F;
  font-size: 0.9375rem;
  border-bottom: 1px solid #FAF6ED;
  padding-bottom: 0.75rem;
  margin-bottom: 0.25rem;
}
.form-label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #525252;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.375rem;
}
.form-input {
  width: 100%;
  padding: 0.625rem 0.75rem;
  background-color: #FDFBF7;
  border: 1px solid #F5EDDB;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  color: #2E2E2E;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.form-input::placeholder { color: #A3A3A3; }
.form-input:focus {
  outline: none;
  border-color: #0D9488;
  box-shadow: 0 0 0 3px rgba(13,148,136,0.15);
}
.lang-badge {
  font-size: 0.625rem;
  font-weight: 700;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
}
.lang-en { color: #3b82f6; background: #eff6ff; }
.lang-fr { color: #059669; background: #ecfdf5; }
</style>
