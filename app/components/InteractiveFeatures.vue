<template>
  <section class="py-24 bg-[#FDFBF7] relative overflow-hidden">
    <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-[#0D9488]/[0.02] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
    <div class="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#0D9488]/[0.02] rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="text-center mb-16" v-reveal>
        <span class="text-[#0D9488] text-sm font-semibold tracking-widest uppercase mb-3 block">{{ t('interactive.guest_experiences') }}</span>
        <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1F1F1F] font-bold">{{ t('interactive.life_at_zonaville') }}</h2>
        <div class="w-12 h-1 bg-[#0D9488] rounded-full mx-auto mt-6"></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Card 1: Landmarks -->
        <div class="bg-[#0D9488]/10 backdrop-blur-2xl rounded-[2rem] p-8 lg:p-10 border border-[#0D9488]/20 shadow-xl hover:shadow-2xl hover:bg-[#0D9488]/15 transition-all duration-700">
          <div class="flex items-center gap-3 mb-8">
            <div class="p-2 bg-white/20 rounded-lg border border-white/30 backdrop-blur-md">
              <MapPin class="w-5 h-5 text-[#064E4B]" />
            </div>
            <span class="text-[#064E4B] text-[10px] font-black tracking-[0.25em] uppercase">{{ t('interactive.location.title') }}</span>
          </div>
          <h3 class="font-serif text-3xl text-[#064E4B] mb-10 leading-tight">{{ t('interactive.location.subtitle') }}</h3>
          <div class="space-y-4 relative">
            <div
              class="absolute left-0 right-0 h-[62px] bg-white/40 rounded-2xl shadow-lg shadow-[#064E4B]/5 transition-all duration-700 border border-white/20 pointer-events-none"
              :style="{ transform: `translateY(${activeIndex * (62 + 16)}px)`, height: '62px' }"
            ></div>
            <div
              v-for="(landmark, index) in landmarks"
              :key="index"
              class="relative flex items-center justify-between h-[62px] px-4 rounded-2xl transition-all duration-500"
              :class="activeIndex === index ? 'scale-[1.02] z-10' : 'opacity-60'"
            >
              <div class="flex items-center gap-4 relative z-10">
                <component :is="landmark.icon" class="w-5 h-5 transition-colors duration-500" :class="activeIndex === index ? 'text-[#064E4B]' : 'text-[#064E4B]/30'" />
                <span class="text-sm font-medium tracking-wide transition-colors duration-500" :class="activeIndex === index ? 'text-[#064E4B]' : 'text-[#064E4B]/60'">{{ landmark.name }}</span>
              </div>
              <span class="text-[10px] font-black font-mono transition-colors duration-500 relative z-10" :class="activeIndex === index ? 'text-[#064E4B]' : 'text-[#064E4B]/40'">{{ landmark.time }}</span>
            </div>
          </div>
          <div class="mt-12 flex items-center gap-3 pt-6 border-t border-[#064E4B]/10">
            <RefreshCw class="w-4 h-4 text-[#064E4B]/30 animate-spin-slow" />
            <span class="text-[9px] uppercase tracking-widest text-[#064E4B]/40 font-bold">{{ t('interactive.location.cycling') }}</span>
          </div>
        </div>

        <!-- Card 2: Amenities -->
        <div class="bg-[#0D9488]/10 backdrop-blur-2xl rounded-[2rem] p-8 lg:p-10 border border-[#0D9488]/20 shadow-xl hover:shadow-2xl hover:bg-[#0D9488]/15 transition-all duration-700">
          <div class="flex items-center gap-3 mb-8">
            <div class="p-2 bg-white/20 rounded-lg border border-white/30 backdrop-blur-md">
              <Coffee class="w-5 h-5 text-[#064E4B]" />
            </div>
            <span class="text-[#064E4B] text-[10px] font-black tracking-[0.25em] uppercase">{{ t('interactive.amenities.title') }}</span>
          </div>
          <h3 class="font-serif text-3xl text-[#064E4B] mb-10 leading-tight">{{ t('interactive.amenities.subtitle') }}</h3>
          <div class="grid grid-cols-2 gap-x-4 gap-y-5 mb-10 relative">
            <div
              class="absolute bg-white/40 rounded-xl shadow-lg shadow-[#064E4B]/5 transition-all duration-700 border border-white/20 pointer-events-none"
              :style="{
                width: 'calc(50% - 8px)',
                height: '46px',
                left: (activeAmenityIndex % 2) === 0 ? '0' : 'calc(50% + 8px)',
                transform: `translateY(${Math.floor(activeAmenityIndex / 2) * (46 + 20)}px)`
              }"
            ></div>
            <div
              v-for="(amenity, index) in amenityList"
              :key="index"
              class="relative flex items-center gap-3 h-[46px] px-3 rounded-xl transition-all duration-700"
              :class="activeAmenityIndex === index ? 'scale-[1.05] z-10' : 'opacity-60'"
            >
              <div class="flex-shrink-0 w-5 h-5 rounded-full border border-[#064E4B]/20 flex items-center justify-center p-1 transition-all duration-500"
                :class="activeAmenityIndex === index ? 'bg-[#064E4B] border-[#064E4B]' : ''">
                <component :is="amenity.icon" class="w-full h-full transition-colors duration-500" :class="activeAmenityIndex === index ? 'text-white' : 'text-[#064E4B]'" />
              </div>
              <span class="text-[10px] whitespace-nowrap font-bold transition-colors duration-500" :class="activeAmenityIndex === index ? 'text-[#064E4B]' : 'text-[#064E4B]/60'">{{ amenity.name }}</span>
            </div>
          </div>
          <div class="mt-auto flex items-center gap-3 pt-6 border-t border-[#064E4B]/10">
            <div class="w-2 h-2 bg-[#064E4B] rounded-full animate-pulse shadow-[0_0_8px_rgba(6,78,75,0.4)]"></div>
            <span class="text-[9px] uppercase tracking-widest text-[#064E4B]/40 font-bold">{{ t('interactive.amenities.live_feed') }}</span>
          </div>
        </div>

        <!-- Card 3: Calendar -->
        <div class="bg-[#0D9488]/10 backdrop-blur-2xl rounded-[2rem] p-8 lg:p-10 border border-[#0D9488]/20 shadow-xl hover:shadow-2xl hover:bg-[#0D9488]/15 transition-all duration-700 flex flex-col">
          <div class="flex items-center gap-3 mb-8">
            <div class="p-2 bg-white/20 rounded-lg border border-white/30 backdrop-blur-md">
              <CalendarIcon class="w-5 h-5 text-[#064E4B]" />
            </div>
            <span class="text-[#064E4B] text-[10px] font-black tracking-[0.25em] uppercase">{{ t('interactive.events.title') }}</span>
          </div>
          <h3 class="font-serif text-3xl text-[#064E4B] mb-2 leading-tight">{{ t('interactive.events.subtitle') }}</h3>
          <p class="text-[#064E4B]/40 text-[10px] tracking-widest uppercase font-bold mb-8">{{ t('interactive.events.venue_availability') }}</p>
          <div class="bg-white/20 border border-white/30 backdrop-blur-md rounded-3xl p-6 mb-8">
            <div class="flex justify-between items-center mb-6">
              <span class="text-[#064E4B] text-[10px] font-black uppercase tracking-[0.3em]">{{ currentMonthYear }}</span>
            </div>
            <div class="grid grid-cols-7 gap-1 text-center">
              <div v-for="(day, i) in dayAbbrevs" :key="i" class="text-[#064E4B]/40 text-[8px] font-black pb-4">{{ day }}</div>
              <div v-for="empty in startDay" :key="'e'+empty" class="aspect-square"></div>
              <div
                v-for="date in daysInMonth"
                :key="date"
                class="aspect-square flex items-center justify-center text-[10px] font-bold rounded-xl transition-all duration-300 relative overflow-hidden"
                :class="[
                  date < todayDate ? 'opacity-40 blur-[0.5px]' : 'text-[#0D9488]',
                  bookedDates.includes(date) && date >= todayDate ? 'opacity-30' : '',
                  date === todayDate ? 'ring-2 ring-[#0D9488] ring-offset-2 ring-offset-[#FDFBF7] shadow-[0_0_15px_rgba(13,148,136,0.2)]' : ''
                ]"
              >
                <div v-if="date === todayDate" class="absolute inset-0 bg-[#0D9488]/10"></div>
                <span class="relative z-10">{{ date }}</span>
              </div>
            </div>
            <div class="mt-6 flex items-center justify-center gap-6 text-[8px] font-black tracking-widest uppercase">
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 border border-[#0D9488] bg-[#0D9488]/10 rounded-full"></div>
                <span class="text-[#064E4B]/60">{{ t('interactive.events.available') }}</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 bg-[#064E4B]/10 rounded-full"></div>
                <span class="text-[#064E4B]/20">{{ t('interactive.events.booked') }}</span>
              </div>
            </div>
          </div>
          <NuxtLink
            :to="`/${locale}/apartments`"
            class="w-full mt-auto py-5 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-2xl font-black tracking-[0.2em] text-[10px] shadow-lg shadow-[#0D9488]/20 transition-all duration-500 flex items-center justify-center gap-3 group"
          >
            {{ t('interactive.events.book_now') }}
            <ArrowRight class="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  MapPin, Building2, Trees, Footprints, Coffee,
  Calendar as CalendarIcon, RefreshCw, ArrowRight,
  Landmark, Wifi, Users, Bed, ShieldCheck, Camera, ParkingCircle, Utensils, Bath, Tv, Wind, Waves
} from 'lucide-vue-next'

const { t, locale } = useI18n()

const activeIndex = ref(0)
const activeAmenityIndex = ref(0)
let cycleInterval, amenityInterval

const landmarks = computed(() => [
  { name: t('interactive.landmarks.mvog_mbi'), time: '5 mins', icon: Footprints },
  { name: t('interactive.landmarks.kennedy_square'), time: '10 mins', icon: Building2 },
  { name: t('interactive.landmarks.national_museum'), time: '8 mins', icon: Landmark },
  { name: t('interactive.landmarks.palais_congres'), time: '15 mins', icon: Landmark },
  { name: t('interactive.landmarks.mont_febe'), time: '20 mins', icon: Trees }
])

const amenityList = computed(() => [
  { name: t('interactive.amenity_list.free_wifi'), icon: Wifi },
  { name: t('interactive.amenity_list.family_friendly'), icon: Users },
  { name: t('interactive.amenity_list.king_size_bed'), icon: Bed },
  { name: t('interactive.amenity_list.security_guard'), icon: ShieldCheck },
  { name: t('interactive.amenity_list.security_camera'), icon: Camera },
  { name: t('interactive.amenity_list.free_parking'), icon: ParkingCircle },
  { name: t('interactive.amenity_list.kitchen'), icon: Utensils },
  { name: t('interactive.amenity_list.bathrooms'), icon: Bath },
  { name: t('interactive.amenity_list.smart_tv'), icon: Tv },
  { name: t('interactive.amenity_list.steam_iron'), icon: Wind },
  { name: t('interactive.amenity_list.laundry_services'), icon: Waves }
])

const dayAbbrevs = computed(() =>
  locale.value === 'fr'
    ? ['D', 'L', 'M', 'M', 'J', 'V', 'S']
    : ['S', 'M', 'T', 'W', 'T', 'F', 'S']
)

const now = new Date()
const todayDate = now.getDate()
const currentMonth = now.getMonth()
const currentYear = now.getFullYear()
const currentMonthYear = now.toLocaleString('default', { month: 'long', year: 'numeric' })
const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
const startDay = new Date(currentYear, currentMonth, 1).getDay()
const bookedDates = [2, 3, 4, 5, 6, 7, 13, 14, 20, 21, 27, 28]

onMounted(() => {
  cycleInterval = setInterval(() => {
    activeIndex.value = (activeIndex.value + 1) % landmarks.value.length
  }, 3000)
  amenityInterval = setInterval(() => {
    activeAmenityIndex.value = (activeAmenityIndex.value + 1) % amenityList.value.length
  }, 2500)
})

onUnmounted(() => {
  clearInterval(cycleInterval)
  clearInterval(amenityInterval)
})
</script>
