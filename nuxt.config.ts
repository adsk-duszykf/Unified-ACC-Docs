// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/icon', '@nuxt/test-utils', '@nuxtjs/tailwindcss'],
  runtimeConfig: {
    // Private keys (only available on server-side)
    autodeskClientSecret: process.env.AUTODESK_CLIENT_SECRET || '',
    public: {
      autodesk: {
        baseUrl: 'https://developer.api.autodesk.com',
        clientId: process.env.AUTODESK_CLIENT_ID || '',
        redirectUri: process.env.AUTODESK_REDIRECT_URI || 'http://localhost:3000/callback'
      }
    }
  }
})