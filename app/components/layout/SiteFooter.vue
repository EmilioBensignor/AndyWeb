<template>
  <footer class="w-full lg:h-26 lg:flex lg:items-center relative z-10 bg-dark text-light gutter py-5 md:py-10 lg:py-0">
    <div class="w-full max-w-sitio flex flex-col lg:flex-row items-center lg:justify-between gap-3 md:gap-6 text-center lg:text-left mx-auto">
      <div class="flex items-center gap-4 md:gap-5 lg:gap-9">
        <a
          :href="ROUTE_NAMES.INSTAGRAM"
          target="_blank"
          rel="noopener"
          :aria-label="`Instagram ${INSTAGRAM_HANDLE}`"
          class="max-md:hidden opacity-70 hover:opacity-100 transition-opacity duration-300"
        >
          <svg class="size-5 md:size-6 block" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path :d="INSTAGRAM_ICON" />
          </svg>
        </a>
        <nav class="flex justify-center gap-x-4 md:gap-x-7 whitespace-nowrap" aria-label="Secciones">
          <NuxtLink
            v-for="link in NAV_LINKS"
            :key="link.to"
            :to="link.to"
            class="enlace-peso font-serif text-sm iph:text-base md:text-xl"
            :data-texto="link.label"
          >
            <span>{{ link.label }}</span>
          </NuxtLink>
        </nav>
      </div>

      <p class="flex flex-col md:flex-row justify-center items-center md:items-baseline gap-1 md:gap-x-1.5 text-sm md:text-base text-light/70">
        <span>© {{ year }} Andy Loisch, Buenos Aires.</span>
        <span class="flex items-baseline gap-x-1.5">
          Desarrollado por
          <a :href="ROUTE_NAMES.MOTIX" target="_blank" rel="noopener" class="enlace-peso font-serif text-light" data-texto="Motix">
            <span>Motix</span>
          </a>
        </span>
      </p>
    </div>
  </footer>
</template>

<script setup>
import { ROUTE_NAMES, NAV_LINKS, INSTAGRAM_HANDLE } from '~/constants/ROUTE_NAMES'

const INSTAGRAM_ICON = 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.39C1.35 2.68.93 3.35.63 4.14.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.39 2.12.66.66 1.33 1.08 2.12 1.39.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56.79-.3 1.46-.72 2.12-1.39.66-.66 1.08-1.33 1.39-2.12.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91-.3-.79-.72-1.46-1.39-2.12C21.32 1.35 20.65.93 19.86.63 19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0z M12 5.84a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zM12 16a4 4 0 110-8 4 4 0 010 8z M19.85 5.6a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z'

const year = new Date().getFullYear()
</script>
