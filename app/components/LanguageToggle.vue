<template>
  <div class="flex items-center gap-1 bg-charcoal-800/20 rounded-full p-1 backdrop-blur-sm">
    <button
      @click="switchLocale('en')"
      :class="[
        'px-3 py-1 text-xs font-medium rounded-full transition-all duration-300',
        locale === 'en'
          ? 'bg-turquoise-500 text-cream-50 shadow-md'
          : scrolled
            ? 'text-charcoal-500 hover:text-turquoise-500'
            : 'text-cream-200 hover:text-white'
      ]"
    >
      English
    </button>
    <button
      @click="switchLocale('fr')"
      :class="[
        'px-3 py-1 text-xs font-medium rounded-full transition-all duration-300',
        locale === 'fr'
          ? 'bg-turquoise-500 text-cream-50 shadow-md'
          : scrolled
            ? 'text-charcoal-500 hover:text-turquoise-500'
            : 'text-cream-200 hover:text-white'
      ]"
    >
      Français
    </button>
  </div>
</template>

<script setup>
const emit = defineEmits(['switched'])

defineProps({
  scrolled: { type: Boolean, default: false }
})

const { locale } = useI18n()
const switchLocalePath = useSwitchLocalePath()

async function switchLocale(lang) {
  if (locale.value === lang) return
  const path = switchLocalePath(lang)
  await navigateTo(path)
  emit('switched')
}
</script>
