<template>
  <div id="zonaville-app" class="min-h-screen bg-cream-50 font-sans">
    <NavBar />
    <main>
      <slot />
    </main>
    <FooterSection />
    <ConciergeBot />
    <WhatsAppButton />
    <CustomCursor />
  </div>
</template>

<script setup>
</script>
