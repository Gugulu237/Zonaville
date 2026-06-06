<template>
  <div />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'dashboard-auth' })

const route = useRoute()

onMounted(() => {
  const locale = route.path.startsWith('/fr/') ? 'fr' : 'en'
  navigateTo(`/${locale}/dashboard/apartments`, { replace: true })
})
</script>
