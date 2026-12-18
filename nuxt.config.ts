export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  runtimeConfig: {
    deepseekKey: '',         // overridden by NUXT_DEEPSEEK_KEY
    bachsApiKey: '',
    bachsWebhookSecret: '',
    bachsSiteUrl: '',
    supabaseSecretKey: '',
    public: {
      bachsMode: 'off', // off | sandbox | production
      bachsCardsEnabled: 'false',
      marketplaceRealEstateEnabled: 'false', // enable only on validated staging database
      marketplaceBookingsEnabled: 'false', // staging only, after booking schema and concurrency tests
      marketplaceEnabled: 'false', // enable only on validated staging database
      googleMapsKey: '',     // overridden by NUXT_PUBLIC_GOOGLE_MAPS_KEY
      supabaseUrl: '',       // overridden by NUXT_PUBLIC_SUPABASE_URL
      supabaseAnonKey: ''    // overridden by NUXT_PUBLIC_SUPABASE_ANON_KEY
    }
  },

  modules: [
    '@nuxtjs/i18n',
    '@pinia/nuxt'
  ],

  css: ['~/assets/css/main.css'],

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {}
    }
  },

  i18n: {
    strategy: 'prefix',
    defaultLocale: 'en',
    locales: [
      { code: 'en', language: 'en-US', name: 'English' },
      { code: 'fr', language: 'fr-FR', name: 'Français' }
    ],
    vueI18n: './i18n.config.ts',
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'zonaville_lang',
      redirectOn: 'root',
      fallbackLocale: 'en'
    },
    bundle: {
      optimizeTranslationDirective: false
    }
  },

  app: {
    head: {
      title: 'Zonaville | Furnished Apartments in Yaoundé',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Comfortable and affordable furnished apartments in Yaoundé, Cameroon. Short and long-term rentals in Nsimeyong, Damas, and Centre Ville.' },
        { name: 'keywords', content: 'appartement meuble yaounde, furnished apartment yaoundé, location meuble yaounde, guest house yaounde, zonaville' },
        { property: 'og:site_name', content: 'Zonaville' },
        { property: 'og:type', content: 'website' },
        { property: 'og:image', content: 'https://zonaville.com/IMG_0894-scaled.jpg' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Zonaville — Furnished Apartments in Yaoundé, Cameroon' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: 'https://zonaville.com/IMG_0894-scaled.jpg' }
      ],
      link: [
        { rel: 'icon', href: '/zonalogo.png', type: 'image/png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;0,900;1,400;1,700&family=Inter:wght@300;400;500;600;700;800;900&display=swap' }
      ]
    }
  }
})
