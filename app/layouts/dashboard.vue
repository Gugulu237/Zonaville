<template>
  <div class="min-h-screen flex font-sans">
    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-30 flex flex-col w-64 bg-charcoal-900"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
      style="transition: transform 0.25s ease"
    >
      <!-- Brand -->
      <div class="flex items-center justify-between px-5 py-5 border-b border-white/5">
        <NuxtLink :to="`/${locale()}/dashboard`" class="flex items-center gap-3 group">
          <div class="w-9 h-9 rounded-xl bg-turquoise-600 flex items-center justify-center shadow-lg shadow-turquoise-600/30 flex-shrink-0">
            <span class="font-serif font-bold text-white text-base leading-none">Z</span>
          </div>
          <div>
            <p class="font-serif font-semibold text-white text-sm leading-none">Zonaville</p>
            <p class="text-charcoal-400 text-[11px] mt-0.5">Admin Dashboard</p>
          </div>
        </NuxtLink>
        <button
          class="lg:hidden p-1 text-charcoal-400 hover:text-white transition-colors"
          @click="sidebarOpen = false"
        >
          <XIcon class="w-4 h-4" />
        </button>
      </div>

      <!-- Nav -->
      <nav class="flex-1 px-3 py-5 overflow-y-auto space-y-0.5">
        <p class="text-charcoal-600 text-[10px] font-semibold uppercase tracking-widest px-3 mb-3">
          Content
        </p>
        <NuxtLink
          :to="`/${locale()}/dashboard/apartments`"
          class="nav-item"
          :class="isActive('/dashboard/apartments') ? 'nav-item--on' : 'nav-item--off'"
          @click="sidebarOpen = false"
        >
          <HomeIcon class="w-4 h-4 flex-shrink-0" />
          <span>Apartments</span>
        </NuxtLink>
      </nav>

      <!-- Footer -->
      <div class="px-3 py-4 border-t border-white/5 space-y-0.5">
        <a
          href="https://eunuqetvwhovqoaeskfj.supabase.co"
          target="_blank"
          rel="noopener noreferrer"
          class="nav-item nav-item--off"
        >
          <ExternalLinkIcon class="w-4 h-4 flex-shrink-0" />
          <span>Supabase Studio</span>
        </a>
        <button
          class="nav-item nav-item--off w-full text-left hover:!text-red-400"
          @click="logout"
        >
          <LogOutIcon class="w-4 h-4 flex-shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>

    <!-- Mobile overlay -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-20 bg-black/50 lg:hidden"
      @click="sidebarOpen = false"
    />

    <!-- Content -->
    <div class="lg:pl-64 flex-1 flex flex-col min-h-screen bg-cream-50">
      <!-- Mobile top bar -->
      <div class="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-cream-200">
        <button
          class="p-1.5 rounded-lg text-charcoal-500 hover:bg-cream-100"
          @click="sidebarOpen = true"
        >
          <MenuIcon class="w-5 h-5" />
        </button>
        <span class="font-serif font-semibold text-charcoal-800 text-sm">Zonaville Admin</span>
      </div>

      <main class="flex-1">
        <ClientOnly><slot /></ClientOnly>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  HomeIcon, LogOutIcon, ExternalLinkIcon, XIcon, MenuIcon,
} from 'lucide-vue-next'

const route = useRoute()
const sidebarOpen = ref(false)

function locale() {
  return route.path.startsWith('/fr/') ? 'fr' : 'en'
}

function isActive(path: string) {
  return route.path.includes(path)
}

async function logout() {
  const {enabled,getClient}=useMarketplaceClient()
  if(enabled) await getClient().auth.signOut()
  navigateTo(`/${locale()}/dashboard/login`)
}
</script>

<style scoped>
.nav-item {
  @apply flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer w-full;
}
.nav-item--on {
  @apply bg-turquoise-600 text-white shadow-lg shadow-turquoise-600/25;
}
.nav-item--off {
  @apply text-charcoal-400 hover:text-white hover:bg-white/10;
}
</style>
