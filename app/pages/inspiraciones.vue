<template>
  <div class="min-h-dvh bg-tela text-dark">
    <LayoutSiteHeader />
    <main class="gutter pt-32 md:pt-44 pb-24 md:pb-36">
      <div class="max-w-sitio mx-auto">
        <header class="flex flex-col gap-10 md:gap-14">
          <div class="flex flex-col xl:flex-row xl:justify-between xl:items-end gap-5 xl:gap-16">
            <h1 class="xl:shrink-0 font-serif text-5xl iph:text-6xl sm:text-7xl md:text-8xl mac:text-7xl font-light leading-[0.9] tracking-tight wrap-break-word">Inspiraciones</h1>
            <p class="text-lg md:text-xl leading-relaxed">Viajo, descubro, observo y capturo. De acá salen las obras: texturas, colores y referencias.</p>
          </div>
          <div v-if="data.colores.length" class="flex flex-col items-center relative border-y border-dark/15 py-11">
            <div class="max-w-full flex justify-center gap-x-2 md:gap-x-5" role="group" aria-label="Filtrar por color">
              <button v-for="color in data.colores" :key="color.id" type="button"
                class="w-7 md:w-8 min-w-0 drop-shadow-[0_6px_6px_rgba(25,25,25,0.22)] active:scale-90 transition-[translate,scale,opacity] duration-300 ease-out cursor-pointer"
                :class="colorActivo === color.id ? '-translate-y-2 scale-110' : colorActivo ? 'opacity-55 hover:opacity-100 hover:-translate-y-1' : 'hover:-translate-y-1'"
                :title="color.nombre" :aria-label="color.nombre" :aria-pressed="colorActivo === color.id" @click="toggleColor(color.id)">
                <svg class="w-full block" viewBox="0 0 28 40" aria-hidden="true">
                  <rect x="2" y="1" width="24" height="5" rx="1.5" class="fill-madera" />
                  <rect x="5" y="6" width="18" height="28" :fill="color.hex" />
                  <path d="M5 10.5h18M5 15h18M5 19.5h18M5 24h18M5 28.5h18" stroke="rgb(25 25 25 / 0.14)" stroke-width="0.8" />
                  <rect x="5" y="6" width="5" height="28" fill="rgb(255 255 255 / 0.28)" />
                  <rect x="19" y="6" width="4" height="28" fill="rgb(25 25 25 / 0.12)" />
                  <rect x="2" y="34" width="24" height="5" rx="1.5" class="fill-madera" />
                  <rect x="2" y="1" width="24" height="2" rx="1" fill="rgb(255 255 255 / 0.3)" />
                </svg>
              </button>
            </div>
            <div class="h-9 flex items-center absolute bottom-1 left-1/2 -translate-x-1/2" aria-live="polite">
              <button v-if="activo" type="button" class="group flex items-center gap-4 cursor-pointer" :aria-label="`Quitar filtro ${activo.nombre}`" @click="toggleColor(colorActivo)">
                <span class="font-mano text-3xl leading-none">{{ activo.nombre }}</span>
                <span class="size-6 flex justify-center items-center border border-dark/20 group-hover:border-primary rounded-full text-dark/50 group-hover:text-primary translate-y-1 transition-colors duration-200" aria-hidden="true">
                  <svg class="size-2.5" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m2 2 6 6M8 2 2 8" /></svg>
                </span>
              </button>
            </div>
          </div>
        </header>

        <template v-if="visibles.length">
          <ul class="columns-2 md:columns-3 xl:columns-4 gap-3 md:gap-5 mt-14 md:mt-20">
            <li v-for="(inspiracion, index) in visibles" :key="inspiracion.id" class="break-inside-avoid mb-3 md:mb-5">
              <button type="button" class="w-full block relative cursor-zoom-in" aria-label="Ampliar inspiración" @click="zoom = index">
                <span class="absolute inset-0 bg-dark/10 rounded-sm animate-pulse" aria-hidden="true" />
                <NuxtImg :src="inspiracion.imagen" sizes="50vw md:33vw xl:25vw" :alt="`Inspiración de Andy Loisch${nombresDeColores(inspiracion)}`" width="1000" height="1333"
                :loading="index < 14 ? 'eager' : 'lazy'" decoding="async" class="w-full h-auto block relative rounded-sm" />
              </button>
            </li>
          </ul>
          <div v-if="visibles.length < filtradas.length" class="flex justify-center mt-12 md:mt-16">
            <button type="button" class="relative bg-dark hover:bg-primary rounded-xl shadow-[0_14px_24px_-12px_rgba(25,25,25,0.6)] text-lg text-light font-medium -rotate-1 hover:rotate-0 active:scale-[0.97] transition-[background-color,rotate,scale] duration-300 ease-out cursor-pointer px-9 py-4"
              @click="cantidad += POR_TANDA">
              <span class="absolute inset-1.5 border-2 border-dashed border-light/60 rounded-lg pointer-events-none" aria-hidden="true" />
              Ver más inspiraciones
            </button>
          </div>
        </template>
        <p v-else class="max-w-[36ch] font-serif text-3xl md:text-4xl font-light leading-tight mt-16 md:mt-24">Todavía no hay inspiraciones cargadas.</p>
      </div>
    </main>
    <GalleryLightbox v-model="zoom" :images="visibles.map((inspiracion) => inspiracion.imagen)" alt="Inspiración de Andy Loisch" />
    <LayoutSiteFooter />
    <LayoutSiteCursor />
  </div>
</template>

<script setup>
definePageMeta({ layout: false })

const DESCRIPTION = 'De dónde salen las obras de Andy Loisch: texturas, colores y referencias.'

useSeoMeta({
  title: 'Inspiraciones por color',
  description: DESCRIPTION,
  ogDescription: DESCRIPTION,
})

const { data } = await useInspiraciones()
useSmoothScroll()

const POR_TANDA = 24

const colorActivo = ref('')
const cantidad = ref(POR_TANDA)
const zoom = ref(null)

const activo = computed(() => data.value.colores.find((color) => color.id === colorActivo.value))

const filtradas = computed(() => {
  if (!colorActivo.value) return data.value.inspiraciones
  return data.value.inspiraciones.filter((inspiracion) => inspiracion.colores.includes(colorActivo.value))
})

const visibles = computed(() => filtradas.value.slice(0, cantidad.value))

function toggleColor(id) {
  colorActivo.value = colorActivo.value === id ? '' : id
  if (colorActivo.value) track('filtro_color', { color: activo.value?.nombre })
  cantidad.value = POR_TANDA
}

function nombresDeColores(inspiracion) {
  const nombres = data.value.colores.filter((color) => inspiracion.colores.includes(color.id)).map((color) => color.nombre.toLowerCase())
  return nombres.length ? `, en ${nombres.join(' y ')}` : ''
}
</script>
