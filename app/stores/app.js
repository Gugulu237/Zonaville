import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const isMobileMenuOpen = ref(false)
  const isBotOpen = ref(false)
  const botHasGreeted = ref(false)
  const currentApartment = ref(null)
  const bookingSuccess = ref(false)

  function toggleMobileMenu() { isMobileMenuOpen.value = !isMobileMenuOpen.value }
  function closeMobileMenu() { isMobileMenuOpen.value = false }
  function toggleBot() { isBotOpen.value = !isBotOpen.value }
  function openBot() { isBotOpen.value = true }
  function closeBot() { isBotOpen.value = false }

  return {
    isMobileMenuOpen, isBotOpen, botHasGreeted, currentApartment, bookingSuccess,
    toggleMobileMenu, closeMobileMenu, toggleBot, openBot, closeBot
  }
})
