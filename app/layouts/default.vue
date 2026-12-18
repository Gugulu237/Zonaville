<template>
  <div id="zonaville-app" class="min-h-screen bg-cream-50 font-sans">
    <NavBar />
    <main>
      <slot />
    </main>
    <FooterSection />
    <ConciergeBot />
    <WhatsAppButton v-if="!accountPage" />
    <CustomCursor />
  </div>
</template>

<script setup>
const route=useRoute()
const accountPage=computed(()=>/\/marketplace\/account\/?$/.test(route.path))
</script>
