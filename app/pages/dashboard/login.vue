<template>
  <div class="min-h-screen flex items-center justify-center bg-charcoal-900 relative overflow-hidden font-sans">
    <!-- Background glow -->
    <div class="absolute -top-40 -right-40 w-96 h-96 bg-turquoise-600/10 rounded-full blur-3xl pointer-events-none" />
    <div class="absolute -bottom-40 -left-40 w-96 h-96 bg-turquoise-600/5 rounded-full blur-3xl pointer-events-none" />

    <div class="relative w-full max-w-sm mx-4">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-turquoise-600 rounded-2xl mb-4 shadow-2xl shadow-turquoise-600/30">
          <span class="font-serif font-bold text-white text-2xl leading-none">Z</span>
        </div>
        <h1 class="font-serif font-bold text-white text-2xl tracking-tight">Zonaville</h1>
        <p class="text-charcoal-400 text-sm mt-1">Admin Dashboard</p>
      </div>

      <!-- Card -->
      <div
        class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl"
        :class="{ 'animate-shake': shaking }"
      >
        <h2 class="font-semibold text-white text-lg mb-6">Sign in to continue</h2>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-charcoal-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div class="relative">
              <LockIcon class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-500" />
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Enter dashboard password"
                autocomplete="current-password"
                class="w-full pl-9 pr-10 py-2.5 bg-white/5 border rounded-xl text-white placeholder-charcoal-500 text-sm focus:outline-none focus:ring-2 transition-colors"
                :class="error
                  ? 'border-red-500/60 focus:ring-red-500/30'
                  : 'border-white/10 focus:ring-turquoise-500/30 focus:border-turquoise-500/50'"
                @input="error = ''"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-500 hover:text-charcoal-300 transition-colors"
                @click="showPassword = !showPassword"
              >
                <EyeOffIcon v-if="showPassword" class="w-4 h-4" />
                <EyeIcon v-else class="w-4 h-4" />
              </button>
            </div>
            <p v-if="error" class="text-red-400 text-xs mt-1.5">{{ error }}</p>
          </div>

          <button
            type="submit"
            class="w-full py-2.5 bg-turquoise-600 hover:bg-turquoise-500 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-turquoise-600/25 text-sm"
          >
            Enter Dashboard
          </button>
        </form>
      </div>

      <p class="text-center text-charcoal-600 text-xs mt-6">
        Zonaville Real Estate &amp; Hospitality — Yaoundé, Cameroon
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LockIcon, EyeIcon, EyeOffIcon } from 'lucide-vue-next'

definePageMeta({ layout: false })

const DASHBOARD_PASSWORD = 'zonaville2024'

const route = useRoute()
const password = ref('')
const showPassword = ref(false)
const error = ref('')
const shaking = ref(false)

async function handleSubmit() {
  if (password.value === DASHBOARD_PASSWORD) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('zv_dash_auth', '1')
    }
    // Derive locale from current path prefix
    const locale = route.path.startsWith('/fr/') ? 'fr' : 'en'
    await navigateTo(`/${locale}/dashboard/apartments`)
  } else {
    error.value = 'Incorrect password. Please try again.'
    shaking.value = true
    password.value = ''
    setTimeout(() => { shaking.value = false }, 500)
  }
}
</script>

<style scoped>
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%       { transform: translateX(-6px); }
  40%       { transform: translateX(6px); }
  60%       { transform: translateX(-4px); }
  80%       { transform: translateX(4px); }
}
.animate-shake {
  animation: shake 0.5s ease;
}
</style>
