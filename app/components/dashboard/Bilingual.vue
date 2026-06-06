<template>
  <div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- EN -->
      <div>
        <label class="flex items-center gap-1.5 text-xs font-semibold text-charcoal-500 uppercase tracking-wider mb-1.5">
          <span class="text-[10px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded">EN</span>
          {{ label }}
          <span v-if="required" class="text-red-400 normal-case font-normal">*</span>
        </label>
        <slot name="en" />
      </div>
      <!-- FR -->
      <div>
        <label class="flex items-center gap-1.5 text-xs font-semibold text-charcoal-500 uppercase tracking-wider mb-1.5">
          <span class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">FR</span>
          {{ label }}
        </label>
        <slot name="fr" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  required?: boolean
}>()
</script>
