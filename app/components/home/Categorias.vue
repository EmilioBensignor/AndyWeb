<template>
  <section ref="rootRef" class="relative gutter pt-28 md:pt-44 pb-24 md:pb-36">
    <i data-stitch data-no-loop data-vertical class="absolute top-0 right-5 md:right-10" />
    <div class="max-w-sitio relative mx-auto">
      <i data-stitch data-no-loop data-vertical class="lg:hidden absolute top-0 left-0" />
      <i data-stitch data-no-loop class="lg:hidden absolute bottom-0 left-0" />
      <ul class="group/list pl-8 md:pl-24" @pointerleave="activeIndex = -1">
        <li v-for="(categoria, index) in categorias" :key="categoria.slug">
          <NuxtLink :to="`/${categoria.slug}`"
            class="group flex justify-between items-center gap-4 md:gap-8 border-t border-dark/15 pointer-fine:group-hover/list:opacity-30 pointer-fine:hover:opacity-100! transition-opacity duration-300 lg:pr-16 py-6 md:py-10"
            @pointerenter="activeIndex = index" @focus="activeIndex = index">
            <div v-if="categoria.imagen" class="size-20 shrink-0 pointer-fine:hidden overflow-hidden">
              <NuxtImg :src="categoria.imagen" :alt="`${categoria.nombre}, obra de Andy Loisch`" width="160" loading="lazy" decoding="async" class="size-full object-cover" :style="foco(categoria.recorte)" />
            </div>
            <div class="min-w-0 flex-1 flex flex-col lg:flex-row lg:justify-between lg:items-center gap-2 lg:gap-8">
              <h3 class="min-w-0 font-serif text-4xl sm:text-5xl md:text-7xl xl:text-8xl font-light leading-none tracking-tight group-hover:text-primary transition-[color,translate] duration-300 ease-out pointer-fine:group-hover:translate-x-4">{{ categoria.nombre }}</h3>
              <p class="shrink-0 lg:text-right eyebrow opacity-60">{{ label(categoria.cantidad) }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </div>
    <i data-stitch data-no-loop data-no-wave class="max-lg:hidden absolute bottom-0 right-[48%]" />
    <div ref="previewRef" class="size-80 xl:size-112 hidden pointer-fine:block fixed top-0 left-0 z-40 pointer-events-none" aria-hidden="true">
      <template v-for="(categoria, index) in categorias" :key="categoria.slug">
        <div v-if="categoria.imagen" class="size-full flex justify-center items-center absolute inset-0 transition-[opacity,scale] duration-300 ease-out"
          :class="activeIndex === index ? 'opacity-100 scale-100' : 'opacity-0 scale-90'">
          <div class="max-w-full max-h-full overflow-hidden shadow-[0_24px_30px_-10px_rgba(25,25,25,0.35)]"
            :style="{ aspectRatio: categoria.recorte?.aspect || categoria.aspect, [(categoria.recorte?.aspect || categoria.aspect) >= 1 ? 'width' : 'height']: '100%' }">
            <NuxtImg :src="categoria.imagen" alt="" width="900" loading="lazy" decoding="async" class="size-full object-cover" :style="foco(categoria.recorte)" />
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup>
import { CATEGORIAS } from '~/constants/CATEGORIAS'

const props = defineProps({
  obras: { type: Array, default: () => [] },
})

const MAX_TILT = 10
const PREVIEW_OFFSET = 200

const rootRef = ref(null)
const previewRef = ref(null)
const activeIndex = ref(-1)

let ctx = null
let disposed = false
let moveX = null
let moveY = null
let tilt = null
let lastX = 0
let settle = null

const categorias = computed(() => CATEGORIAS.map((categoria) => {
  const propias = props.obras.filter((obra) => obra.categoriaSlug === categoria.slug)
  const portada = propias.find((obra) => obra.portadaCategoria) || propias[0]
  return { ...categoria, cantidad: propias.length, imagen: portada?.imagen || '/images/backgrounds/Textura-3.webp', aspect: portada?.proporcion || 1, recorte: portada?.recorteCategoria }
}))

function foco(recorte) {
  const { zoom = 1, x = 50, y = 50 } = recorte || {}
  return { objectPosition: `${x}% ${y}%`, scale: zoom, transformOrigin: `${x}% ${y}%` }
}

function label(cantidad) {
  if (!cantidad) return 'Próximamente'
  return `${cantidad} ${cantidad === 1 ? 'obra' : 'obras'}`
}

function onMove(event) {
  if (!moveX) return
  const half = previewRef.value.offsetWidth / 2
  moveX(event.clientX - half + PREVIEW_OFFSET)
  moveY(event.clientY - half)
  tilt(Math.max(-MAX_TILT, Math.min(MAX_TILT, (event.clientX - lastX) * 0.6)))
  lastX = event.clientX
  clearTimeout(settle)
  settle = setTimeout(() => tilt(0), 90)
}

onMounted(async () => {
  if (prefersReducedMotion() || !hasFinePointer()) return
  const { gsap } = await loadGsap()
  if (disposed) return

  ctx = gsap.context(() => {
    moveX = gsap.quickTo(previewRef.value, 'x', { duration: 0.5, ease: 'power3.out' })
    moveY = gsap.quickTo(previewRef.value, 'y', { duration: 0.5, ease: 'power3.out' })
    tilt = gsap.quickTo(previewRef.value, 'rotation', { duration: 0.7, ease: 'power3.out' })
  }, rootRef.value)
  window.addEventListener('pointermove', onMove, { passive: true })
})

onBeforeUnmount(() => {
  disposed = true
  clearTimeout(settle)
  window.removeEventListener('pointermove', onMove)
  ctx?.revert()
  ctx = null
})
</script>
