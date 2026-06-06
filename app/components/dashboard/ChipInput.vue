<template>
  <div class="space-y-2">
    <!-- Input row -->
    <div class="flex gap-2">
      <input
        v-model="input"
        class="flex-1 px-3 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm text-charcoal-800
               placeholder-charcoal-300 focus:outline-none focus:ring-2 focus:ring-turquoise-500/30
               focus:border-turquoise-500 transition-colors"
        :placeholder="placeholder"
        @keydown.enter.prevent="add"
        @keydown.comma.prevent="add"
        @keydown.tab.prevent="add"
      />
      <button
        type="button"
        class="px-3 py-2 bg-white border border-cream-200 rounded-xl text-charcoal-500 hover:bg-cream-50
               hover:text-turquoise-600 hover:border-turquoise-300 transition-colors"
        @click="add"
      >
        <PlusIcon class="w-4 h-4" />
      </button>
    </div>

    <!-- Chips -->
    <div v-if="modelValue.length > 0" class="flex flex-wrap gap-1.5">
      <!-- Image thumbnails mode -->
      <template v-if="showChipsAsImages">
        <div
          v-for="(item, i) in modelValue"
          :key="i"
          class="relative group w-20 h-16 rounded-xl overflow-hidden bg-cream-100 border border-cream-200"
        >
          <img
            :src="item"
            :alt="`Image ${i + 1}`"
            class="w-full h-full object-cover"
            @error="(e) => ((e.target as HTMLImageElement).style.opacity = '0.2')"
          />
          <button
            type="button"
            class="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 transition-colors"
            @click="remove(i)"
          >
            <XIcon class="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </template>

      <!-- Text chip mode -->
      <template v-else>
        <span
          v-for="(item, i) in modelValue"
          :key="i"
          class="inline-flex items-center gap-1 text-xs bg-turquoise-50 text-turquoise-700
                 border border-turquoise-100 px-2.5 py-1 rounded-full font-medium"
        >
          {{ item }}
          <button
            type="button"
            class="ml-0.5 hover:text-red-500 transition-colors"
            @click="remove(i)"
          >
            <XIcon class="w-3 h-3" />
          </button>
        </span>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon, XIcon } from 'lucide-vue-next'

const props = defineProps<{
  modelValue: string[]
  placeholder?: string
  showChipsAsImages?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const input = ref('')

function add() {
  const val = input.value.trim()
  if (!val || props.modelValue.includes(val)) { input.value = ''; return }
  emit('update:modelValue', [...props.modelValue, val])
  input.value = ''
}

function remove(i: number) {
  const next = [...props.modelValue]
  next.splice(i, 1)
  emit('update:modelValue', next)
}
</script>
