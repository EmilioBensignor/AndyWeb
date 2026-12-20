import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  css: ["~/assets/main.css"],
  app: {
    head: {
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      ],
    },
  },
  modules: [
    '@nuxt/image',
    '@nuxtjs/seo',
    '@nuxt/fonts',
    '@nuxtjs/supabase',
  ],
  supabase: {
    redirect: false,
  },
  fonts: {
    processCSSVariables: true,
    defaults: {
      weights: [400, 500, 600],
    },
    families: [
      { name: 'Figtree', provider: 'google', weights: [400, 500, 600], styles: ['normal'] },
      { name: 'Fraunces', provider: 'google', weights: ['100 900'], styles: ['normal'] },
      { name: 'Bricolage Grotesque', provider: 'google', weights: ['200 800'], global: true },
      { name: 'Caveat', provider: 'google', weights: ['400 700'], global: true },
    ],
  },
  nitro: {
    vercel: {
      config: {
        images: {
          minimumCacheTTL: 60 * 60 * 24 * 30,
        },
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['gsap', 'gsap/ScrollTrigger', 'lenis'],
    },
  },

  $production: {
    routeRules: {
      '/': { isr: 600 },
      '/bordados': { isr: 600 },
      '/bordados/**': { isr: 600 },
      '/ropa-intervenida': { isr: 600 },
      '/ropa-intervenida/**': { isr: 600 },
      '/inspiraciones': { isr: 600 },
    },
  },
  routeRules: {
    '/obras': { redirect: { to: '/bordados', statusCode: 301 } },
    '/obras/**': { redirect: { to: '/bordados/**', statusCode: 301 } },
  },
  runtimeConfig: {
    public: {
      gaId: '',
    },
  },
  site: {
    url: 'https://www.andyloisch.com.ar',
    name: 'Andy Loisch',
    description: 'Bordados y ropa intervenida hechos a mano por Andy Loisch en Buenos Aires.',
    defaultLocale: 'es',
  },
  schemaOrg: {
    identity: {
      type: 'Person',
      name: 'Andy Loisch',
      jobTitle: 'Artista textil',
      image: '/images/home/Andy-Loisch-Desktop.jpg',
      sameAs: ['https://www.instagram.com/andyloischbordados/'],
      address: { addressLocality: 'Buenos Aires', addressCountry: 'AR' },
    },
  },
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
  },
  ogImage: {
    enabled: false,
  },
  image: {
    quality: 80,
    provider: process.env.VERCEL ? 'vercel' : 'none',
    domains: ['qbokejuhfietvfmcekaw.supabase.co'],
    screens: {
      xs: 320,
      sm: 480,
      md: 768,
      lg: 1080,
      xl: 1280,
      xxl: 1440,
      '2xl': 1920,
    },
  },
})
