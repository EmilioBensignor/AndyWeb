<template>
  <div class="min-h-dvh bg-tela text-dark">
    <LayoutSiteHeader />
    <main class="gutter pt-32 md:pt-44 pb-24 md:pb-36">
      <div class="max-w-sitio mx-auto">
        <header class="flex flex-col gap-10 md:gap-14">
          <div class="flex flex-col xl:flex-row xl:justify-between xl:items-end gap-5 xl:gap-16">
            <h1 class="xl:shrink-0 font-serif text-5xl iph:text-6xl sm:text-7xl md:text-8xl mac:text-7xl font-light leading-[0.9] tracking-tight wrap-break-word">{{ categoria.nombre }}</h1>
            <p class="text-lg md:text-xl leading-relaxed">{{ intro }}</p>
          </div>
          <div v-if="obras.length" class="flex flex-col md:flex-row md:justify-between md:items-center gap-5 border-y border-dark/15 py-4">
            <label class="w-full md:w-72 flex items-center gap-3 border-b border-transparent focus-within:border-primary transition-colors duration-200 py-1">
              <svg class="size-5 shrink-0 stroke-dark/50" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span class="sr-only">Buscar {{ categoria.plural }}</span>
              <input v-model="query" type="search" :placeholder="`Buscar ${categoria.plural}`" class="w-full bg-transparent text-lg placeholder:text-dark/40 outline-none">
            </label>
            <div v-if="formatos.length > 1" class="flex flex-wrap gap-2" role="group" aria-label="Formato">
              <button v-for="formato in [{ value: '', label: 'Todos' }, ...formatos]" :key="formato.value" type="button"
                class="border rounded-full text-sm font-medium active:scale-[0.97] transition-[background-color,border-color,color,scale] duration-200 cursor-pointer px-4 py-1.5"
                :class="formatoActivo === formato.value ? 'bg-dark border-dark text-light' : 'border-dark/25 hover:border-dark'"
                :aria-pressed="formatoActivo === formato.value" @click="formatoActivo = formato.value">
                {{ formato.label }}
              </button>
            </div>
          </div>
          <hr v-else class="border-dark/15">
        </header>

        <Thread v-if="visibles.length" :key="filtroKey" scroll class="mt-14 md:mt-20">
          <i data-stitch data-vertical class="absolute -top-14 md:-top-20 left-[8%]" />
          <ul class="flex flex-wrap items-start gap-x-5 md:gap-x-10 xl:gap-x-12 gap-y-14 md:gap-y-20 pt-10 [--fila:7.5rem] iph:[--fila:8.5rem] md:[--fila:13rem] xl:[--fila:15rem] mac:[--fila:13rem] [--marco:1rem] md:[--marco:1.5rem]">
            <li v-for="(obra, index) in visibles" :key="obra.id" :class="OFFSETS[index % OFFSETS.length]" :style="flexDe(obra)">
              <component :is="obra.placeholder ? 'div' : NuxtLink" :to="obra.placeholder ? undefined : `/${categoria.slug}/${obra.slug}`" class="group block relative">
                <i class="size-5 absolute -top-2.5 left-1/2 z-10 -ml-2.5" aria-hidden="true">
                  <svg class="size-full" viewBox="0 0 20 20" fill="none">
              <circle cx="10.6" cy="11" r="5.2" class="fill-dark/25" />
              <circle cx="10" cy="10" r="5.2" class="fill-primary" />
              <path d="M6.4 10.6c1.2-2.6 4.6-3.4 7.2-1.2M7.2 12.6c1.6-1.6 4.2-1.8 6 .2" class="stroke-secondary/70" stroke-width="1.1" stroke-linecap="round" />
              <circle cx="8.2" cy="8" r="1.3" class="fill-white/50" />
            </svg>
                </i>
                <div class="bg-white shadow-[0_22px_36px_-14px_rgba(25,25,25,0.4)] group-hover:rotate-0 group-hover:scale-[1.03] transition-[rotate,scale] duration-300 ease-out p-2 md:p-3"
                  :class="TILTS[index % TILTS.length]">
                  <div class="relative">
                    <span class="absolute inset-0 bg-dark/10 animate-pulse" aria-hidden="true" />
                  <NuxtImg :src="obra.imagen" :alt="`${obra.titulo}, ${categoria.singular.toLowerCase()} de Andy Loisch`" :loading="index < 3 ? 'eager' : 'lazy'" decoding="async"
                    sizes="50vw md:33vw lg:25vw" class="w-full relative object-cover" :class="obra.placeholder && 'saturate-50 opacity-80'" :style="{ aspectRatio: obra.aspect || '3 / 4' }" />
                  </div>
                  <h2 class="font-mano text-2xl md:text-3xl leading-none pt-2.5">{{ obra.titulo }}</h2>
                </div>
              </component>
            </li>
            <li class="grow-[10]" aria-hidden="true" />
          </ul>
          <i v-for="curva in curvas" :key="curva.top" data-stitch data-no-loop data-no-wave class="absolute" :style="curva" />
          <i data-stitch data-no-loop data-vertical class="absolute -bottom-28 md:-bottom-40 right-[12%]" />
        </Thread>

        <div v-else class="flex flex-col items-start gap-6 mt-16 md:mt-24">
          <p class="max-w-[36ch] font-serif text-3xl md:text-4xl font-light leading-tight">{{ vacio }}</p>
          <button type="button" class="text-lg text-primary underline underline-offset-4 hover:text-secondary cursor-pointer" @click="limpiar">
            Ver todos
          </button>
        </div>
      </div>
    </main>
    <LayoutSiteFooter />
    <LayoutSiteCursor />
  </div>
</template>

<script setup>
import { NuxtLink } from '#components'
import { FORMATOS } from '~/constants/CATEGORIAS'

const props = defineProps({
  categoria: { type: Object, required: true },
  obras: { type: Array, default: () => [] },
  intro: { type: String, default: '' },
})

const OFFSETS = ['', 'mt-4 md:mt-8', 'mt-2 md:mt-3', 'mt-6 md:mt-12', 'md:mt-5']
const TILTS = ['-rotate-1', 'rotate-1', '-rotate-2', 'rotate-2', 'rotate-[0.5deg]']
const OBRAS_POR_CURVA = 4
const CURVAS_MAX = 10
const PLACEHOLDER_IMAGES = ['Textura-3', 'Textura-1', 'Textura-4', 'Textura-2', 'Textura-3', 'Textura-1']

useSchemaOrg([
  defineWebPage({ '@type': 'CollectionPage' }),
  defineItemList({
    itemListElement: computed(() => props.obras.map((obra, index) => ({
      position: index + 1,
      name: obra.titulo,
      url: `/${props.categoria.slug}/${obra.slug}`,
    }))),
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Inicio', item: '/' },
      { name: props.categoria.nombre, item: `/${props.categoria.slug}` },
    ],
  }),
])

const query = ref('')
const formatoActivo = ref('')

const formatos = computed(() => FORMATOS.filter((formato) => props.obras.some((obra) => obra.formato === formato.value)))

// TODO: sacar los placeholders cuando Andy cargue las prendas en el PCM
const placeholders = computed(() => PLACEHOLDER_IMAGES.map((textura, index) => ({
  id: `placeholder-${index}`,
  titulo: 'Próximamente',
  medidas: props.categoria.singular,
  imagen: `/images/backgrounds/${textura}.webp`,
  placeholder: true,
})))

const visibles = computed(() => {
  if (!props.obras.length) return placeholders.value
  const texto = normalize(query.value.trim())
  return props.obras.filter((obra) => {
    if (formatoActivo.value && obra.formato !== formatoActivo.value) return false
    if (!texto) return true
    return normalize(`${obra.titulo} ${obra.descripcion} ${obra.anio}`).includes(texto)
  })
})

const curvas = computed(() => {
  const total = Math.min(CURVAS_MAX, Math.max(2, Math.round(visibles.value.length / OBRAS_POR_CURVA)))
  return Array.from({ length: total }, (_, i) => ({
    top: `${((i + 1) / (total + 1)) * 100}%`,
    left: `${i % 2 ? 10 + (i % 3) * 4 : 74 + (i % 3) * 5}%`,
  }))
})
const filtroKey = computed(() => visibles.value.map((obra) => obra.id).join())

const vacio = computed(() => {
  if (query.value.trim()) return `No encontré ${props.categoria.plural} con «${query.value.trim()}».`
  return `No hay ${props.categoria.plural} en este formato.`
})

function flexDe(obra) {
  const aspect = obra.proporcion || 0.75
  return { flex: `${aspect} 1 calc(${aspect} * var(--fila) + var(--marco))` }
}

function normalize(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function limpiar() {
  query.value = ''
  formatoActivo.value = ''
}
</script>
