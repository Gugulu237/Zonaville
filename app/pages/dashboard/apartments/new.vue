<template>
  <DashboardApartmentForm
    :is-edit="false"
    @saved="onSaved"
    @cancelled="goBack"
  />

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
import { CheckCircleIcon } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard', middleware: 'dashboard-auth' })

const route = useRoute()
const toast = ref('')

function prefix() {
  return route.path.startsWith('/fr/') ? '/fr' : '/en'
}

function goBack() {
  navigateTo(`${prefix()}/dashboard/apartments`)
}

function onSaved(data: { name: string }) {
  toast.value = `"${data.name}" created successfully!`
  setTimeout(() => { navigateTo(`${prefix()}/dashboard/apartments`) }, 1200)
}
</script>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(8px); }
</style>
