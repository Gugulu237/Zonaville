<template>
  <Transition name="bot-slide">
    <div
      v-if="store.isBotOpen"
      :class="[
        'fixed z-50 bg-white overflow-hidden flex flex-col shadow-2xl border border-turquoise-100/50',
        isMobile
          ? 'inset-0 rounded-none'
          : 'bottom-6 right-6 w-[400px] max-w-[calc(100vw-3rem)] h-[600px] max-h-[calc(100vh-6rem)] rounded-3xl'
      ]"
    >
      <!-- Header -->
      <div class="bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-5 py-4 flex items-center gap-3 shrink-0">
        <div class="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
          <span class="text-white font-serif font-bold text-sm">Z</span>
        </div>
        <div class="flex-1">
          <h3 class="text-white font-semibold text-sm">Zona — Concierge</h3>
          <div class="flex items-center gap-1.5">
            <div class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span class="text-white/70 text-xs">{{ locale === 'fr' ? 'En ligne' : 'Online' }}</span>
          </div>
        </div>
        <button
          @click="store.closeBot()"
          class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all duration-300"
          aria-label="Close chat"
        >
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Messages -->
      <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-[#F0FDFA]/50 to-white/80">
        <div v-for="(msg, index) in messages" :key="index" :class="msg.from === 'user' ? 'flex justify-end' : 'flex justify-start'">
          <div
            :class="[
              'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
              msg.from === 'bot'
                ? 'bg-white shadow-sm border border-[#0D9488]/10 rounded-bl-md text-charcoal-700'
                : 'bg-[#0D9488] text-white rounded-br-md'
            ]"
          >
            <div v-html="renderMarkdown(msg.text)" class="whitespace-pre-line"></div>
            <div v-if="msg.actions && msg.actions.length" class="mt-3 flex flex-wrap gap-2">
              <NuxtLink
                v-for="(action, ai) in msg.actions"
                :key="ai"
                :to="action.href"
                @click="store.closeBot()"
                class="inline-flex items-center gap-1.5 bg-[#0D9488]/10 hover:bg-[#0D9488]/20 text-[#0D9488] text-xs font-bold px-3 py-2 rounded-xl transition-all duration-300 border border-[#0D9488]/10"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
                {{ action.label }}
              </NuxtLink>
            </div>
            <div v-if="msg.links && msg.links.length" class="mt-3 flex flex-wrap gap-2">
              <a
                v-for="(link, li) in msg.links"
                :key="li"
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 bg-[#064E4B]/10 hover:bg-[#064E4B]/20 text-[#064E4B] text-xs font-bold px-3 py-2 rounded-xl transition-all duration-300 border border-[#064E4B]/10"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
                {{ link.label }}
              </a>
            </div>
          </div>
        </div>

        <div v-if="currentChips.length && !isTyping" class="flex flex-wrap gap-2 pt-1">
          <button
            v-for="(chip, ci) in currentChips"
            :key="ci"
            @click="handleChip(chip)"
            class="bg-[#0D9488]/5 hover:bg-[#0D9488]/15 text-[#0D9488] text-xs font-semibold px-4 py-2 rounded-full border border-[#0D9488]/20 transition-all duration-300 hover:shadow-sm"
          >
            {{ chip }}
          </button>
        </div>

        <div v-if="isTyping" class="flex justify-start">
          <div class="bg-white shadow-sm border border-[#0D9488]/10 rounded-2xl rounded-bl-md px-4 py-3 max-w-[85%]">
            <div class="flex gap-1.5">
              <div class="w-2 h-2 rounded-full bg-[#0D9488]/40 animate-bounce" style="animation-delay: 0ms"></div>
              <div class="w-2 h-2 rounded-full bg-[#0D9488]/40 animate-bounce" style="animation-delay: 150ms"></div>
              <div class="w-2 h-2 rounded-full bg-[#0D9488]/40 animate-bounce" style="animation-delay: 300ms"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Input -->
      <div class="p-3 border-t border-[#0D9488]/10 bg-white shrink-0">
        <div class="flex gap-2">
          <input
            ref="inputEl"
            v-model="userInput"
            @keyup.enter="sendMessage"
            :disabled="isTyping"
            :placeholder="locale === 'fr' ? 'Posez votre question...' : 'Ask me anything...'"
            class="flex-1 bg-[#F0FDFA]/50 border border-[#0D9488]/15 rounded-full px-4 py-2.5 text-sm text-charcoal-700 placeholder:text-charcoal-300 focus:outline-none focus:border-[#0D9488]/40 focus:ring-2 focus:ring-[#0D9488]/10 transition-all duration-300 disabled:opacity-50"
          />
          <button
            @click="sendMessage"
            :disabled="!userInput.trim() || isTyping"
            class="w-10 h-10 rounded-full bg-[#0D9488] text-white flex items-center justify-center hover:bg-[#0F766E] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, computed } from 'vue'
import { useAppStore } from '~/stores/app'

const { locale } = useI18n()
const store = useAppStore()
const route = useRoute()

const userInput = ref('')
const messages = ref([])
const isTyping = ref(false)
const messagesContainer = ref(null)
const inputEl = ref(null)
const currentChips = ref([])
const conversationHistory = ref([]) // DeepSeek format: [{role, content}]

const isMobile = computed(() => import.meta.client && window.innerWidth < 640)

function renderMarkdown(text) {
  if (!text) return ''
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-[#064E4B]">$1</strong>')
    .replace(/\n/g, '<br>')
}

async function callAI() {
  const res = await $fetch('/api/chat', {
    method: 'POST',
    body: {
      messages: conversationHistory.value.slice(-20),
      locale: locale.value,
      path: route.path
    }
  })
  return res
}

function pushBotMessage(text: string, chips: string[] = [], actions: any[] = [], links: any[] = []) {
  const safeText = text?.trim() || (locale.value === 'fr' ? "Je suis là ! Comment puis-je vous aider ?" : "I'm here! How can I help you?")
  messages.value.push({ from: 'bot', text: safeText, actions, links })
  currentChips.value = chips
  conversationHistory.value.push({ role: 'assistant', content: safeText })
  saveSession()
  nextTick(() => scrollToBottom())
}

async function sendMessage() {
  const text = userInput.value.trim()
  if (!text || isTyping.value) return

  messages.value.push({ from: 'user', text })
  conversationHistory.value.push({ role: 'user', content: text })
  userInput.value = ''
  currentChips.value = []
  isTyping.value = true
  saveSession()
  nextTick(() => scrollToBottom())

  try {
    const res = await callAI()
    isTyping.value = false
    pushBotMessage(res.reply, res.chips)
  } catch {
    isTyping.value = false
    const fallback = locale.value === 'fr'
      ? "Désolé, j'ai rencontré un problème technique. Contactez-nous directement :\n\n💬 **WhatsApp** : +237 675 773 735\n📧 booking@zonaville.com"
      : "Sorry, I hit a technical issue. Reach us directly:\n\n💬 **WhatsApp**: +237 675 773 735\n📧 booking@zonaville.com"
    pushBotMessage(fallback, [], [], [{ label: 'WhatsApp', href: 'https://wa.me/237675773735' }])
  }
}

function handleChip(chipLabel: string) {
  userInput.value = chipLabel
  sendMessage()
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTo({ top: messagesContainer.value.scrollHeight, behavior: 'smooth' })
  }
}

function saveSession() {
  try {
    sessionStorage.setItem('zona_messages', JSON.stringify(messages.value))
    sessionStorage.setItem('zona_chips', JSON.stringify(currentChips.value))
    sessionStorage.setItem('zona_history', JSON.stringify(conversationHistory.value))
  } catch (e) {}
}

function restoreSession() {
  try {
    const saved = sessionStorage.getItem('zona_messages')
    if (saved) {
      messages.value = JSON.parse(saved)
      const savedChips = sessionStorage.getItem('zona_chips')
      const savedHistory = sessionStorage.getItem('zona_history')
      currentChips.value = savedChips ? JSON.parse(savedChips) : []
      conversationHistory.value = savedHistory ? JSON.parse(savedHistory) : []
      return true
    }
  } catch (e) {}
  return false
}

function getWelcomeMessage() {
  const lang = locale.value
  const routeName = route.name || ''

  if (routeName.includes('portal')) {
    return {
      text: lang === 'fr'
        ? "Bonjour ! 🏘️ Je suis **Zona**, votre agent immobilier IA chez Zonaville. Je connais chaque propriété de notre portail en temps réel — prix, superficie, localisation. Qu'est-ce qui vous intéresse ?"
        : "Hello! 🏘️ I'm **Zona**, your AI property agent at Zonaville. I know every listing in our portal in real time — prices, areas, locations. What are you looking for?",
      chips: lang === 'fr'
        ? ['Terrains disponibles', 'Résidences', 'Budget et prix', 'Parler à Billy']
        : ['Available land', 'Residential properties', 'Budget & pricing', 'Talk to Billy'],
    }
  }
  if (routeName.includes('apartments')) {
    return {
      text: lang === 'fr'
        ? "Bienvenue ! 😊 Je suis **Zona**, votre concierge IA. Je connais tous nos appartements par cœur — tarifs, équipements, disponibilités. Comment puis-je vous aider ?"
        : "Welcome! 😊 I'm **Zona**, your AI concierge. I know all our apartments inside out — prices, amenities, availability. How can I help?",
      chips: lang === 'fr'
        ? ['Tarifs & options', 'Pour les familles', 'Long séjour', 'Comment réserver']
        : ['Pricing & options', 'For families', 'Long stay', 'How to book'],
    }
  }
  return {
    text: lang === 'fr'
      ? "Bienvenue chez Zonaville ! 🏡 Je suis **Zona**, votre concierge et agent immobilier IA. J'ai accès en temps réel à nos **appartements meublés** et à notre **portail immobilier**. Que souhaitez-vous ?"
      : "Welcome to Zonaville! 🏡 I'm **Zona**, your AI concierge and property agent. I have real-time access to our **furnished apartments** and our **property portal**. What can I help you with?",
    chips: lang === 'fr'
      ? ['Appartements meublés', 'Propriétés à vendre', 'Tarifs', 'Contacter Billy']
      : ['Furnished apartments', 'Properties for sale', 'Pricing', 'Contact Billy'],
  }
}

watch(() => store.isBotOpen, (open) => {
  if (open && messages.value.length === 0) {
    const restored = restoreSession()
    if (!restored) {
      const welcome = getWelcomeMessage()
      messages.value.push({ from: 'bot', text: welcome.text, actions: [], links: [] })
      currentChips.value = welcome.chips
      saveSession()
    }
    nextTick(() => scrollToBottom())
  }
  if (open) nextTick(() => inputEl.value?.focus())
})

watch(() => locale.value, () => {
  messages.value = []
  currentChips.value = []
  conversationHistory.value = []
  const welcome = getWelcomeMessage()
  messages.value.push({ from: 'bot', text: welcome.text, actions: [], links: [] })
  currentChips.value = welcome.chips
  saveSession()
  if (store.isBotOpen) nextTick(() => scrollToBottom())
})

onMounted(() => { restoreSession() })
</script>

<style scoped>
.bot-slide-enter-active, .bot-slide-leave-active { transition: opacity 0.4s ease, transform 0.4s ease; }
.bot-slide-enter-from, .bot-slide-leave-to { opacity: 0; transform: translateY(20px) scale(0.95); }
</style>
