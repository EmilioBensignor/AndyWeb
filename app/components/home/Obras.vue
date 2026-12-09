<template>
  <section ref="rootRef" class="cutting-mat w-full md:h-dvh relative [--mat:var(--color-corte)] text-light md:overflow-hidden">
    <Thread ref="threadRef" tone="light" class="w-full md:w-max md:h-full grid md:flex grid-cols-2 grid-flow-row-dense items-start md:items-center gap-x-4 gap-y-12 md:gap-20 px-5 md:px-24 pt-20 pb-28 md:pt-32 md:pb-4">
      <i data-stitch data-vertical class="absolute top-0 right-5 md:right-auto md:left-10" />
      <h2 class="w-fit col-span-2 relative font-serif text-7xl md:text-9xl xl:text-[10rem] mac:text-9xl font-light leading-[0.85] tracking-tight">
        <i data-stitch data-vertical data-no-wave data-no-loop class="md:hidden absolute top-1/2 left-[calc(100vw-2.5rem)]" />
        Mis<br>obras
      </h2>
      <NuxtLink v-for="(obra, index) in obras" :key="obra.id" :to="`/${obra.categoriaSlug}/${obra.slug}`"
        class="group md:w-max shrink-0 relative text-dark"
        :class="[index % 2 ? 'max-md:col-start-1 max-md:mt-14 md:mt-16' : 'max-md:col-start-2 md:-mt-12', index >= MOBILE_COUNT && 'max-md:hidden']">
        <i data-stitch data-no-loop :data-no-wave="index === 0 || undefined" class="size-5 absolute -top-2.5 left-1/2 z-10 -ml-2.5" aria-hidden="true">
          <svg class="size-full" viewBox="0 0 20 20" fill="none">
              <circle cx="10.6" cy="11" r="5.2" class="fill-dark/25" />
              <circle cx="10" cy="10" r="5.2" class="fill-primary" />
              <path d="M6.4 10.6c1.2-2.6 4.6-3.4 7.2-1.2M7.2 12.6c1.6-1.6 4.2-1.8 6 .2" class="stroke-secondary/70" stroke-width="1.1" stroke-linecap="round" />
              <circle cx="8.2" cy="8" r="1.3" class="fill-white/50" />
            </svg>
        </i>
        <div class="bg-light shadow-[0_22px_36px_-12px_rgba(0,0,0,0.55)] group-hover:rotate-0 group-hover:scale-[1.04] transition-[rotate,scale] duration-300 ease-out p-2.5 md:p-3.5"
          :class="index % 2 ? 'rotate-3' : '-rotate-2'">
          <div class="relative overflow-hidden">
            <span class="absolute inset-0 bg-dark/10 animate-pulse" aria-hidden="true" />
            <NuxtImg :src="obra.imagen" :alt="`${obra.titulo}, obra de Andy Loisch`" sizes="50vw md:40vw" loading="lazy" decoding="async" class="w-full md:w-auto md:max-w-none relative object-cover" :class="SIZE_CLASSES[sizeOf(obra)]"
              :style="encuadre(obra)" />
          </div>
          <h3 class="font-mano text-xl iph:text-2xl md:text-4xl leading-none wrap-break-word pt-3">{{ obra.titulo }}</h3>
        </div>
      </NuxtLink>
      <NuxtLink :to="ROUTE_NAMES.BORDADOS" class="group col-span-2 justify-self-center shrink-0 flex items-center gap-5 relative bg-light rounded-md shadow-[0_22px_36px_-12px_rgba(0,0,0,0.55)] font-serif text-3xl md:text-5xl text-dark leading-none rotate-3 hover:rotate-0 active:scale-[0.97] transition-[rotate,scale] duration-300 ease-out px-6 md:px-8 py-8 md:py-12 mt-16 md:mt-0 md:mr-24">
        <span class="absolute inset-2 border-2 border-dashed border-dark/20 rounded pointer-events-none" aria-hidden="true" />
        <i data-stitch data-no-loop class="size-5 shrink-0 bg-corte rounded-full" aria-hidden="true" />
        Seguir<br>explorando
        <i data-stitch="flat" data-no-loop class="absolute top-1/2 right-0" aria-hidden="true" />
      </NuxtLink>
      <i data-stitch data-vertical data-no-wave data-no-loop class="absolute right-5 md:right-10 bottom-0" />
    </Thread>
  </section>
</template>

<script setup>
import { ROUTE_NAMES } from '~/constants/ROUTE_NAMES'

defineProps({
  obras: { type: Array, default: () => [] },
})

const SIZE_CLASSES = {
  small: 'md:h-[40dvh] mac:h-[34dvh]',
  medium: 'md:h-[46dvh] mac:h-[40dvh]',
  large: 'md:h-[52dvh] mac:h-[46dvh]',
}
const MOBILE_COUNT = 10
const NEEDLE_LEAD = 0.35
const PAN_SCRUB = 1.2

const rootRef = ref(null)
const threadRef = ref(null)

const progress = { enter: 0, pan: 0 }
let media = null
let disposed = false

function encuadre(obra) {
  const { aspect, zoom = 1, x = 50, y = 50 } = obra.recorte || {}
  return { aspectRatio: aspect || obra.aspect || '3 / 4', objectPosition: `${x}% ${y}%`, scale: zoom, transformOrigin: `${x}% ${y}%` }
}

function sizeOf(obra) {
  if (obra.ancho >= 80) return 'large'
  if (obra.ancho >= 40) return 'medium'
  return 'small'
}

function draw() {
  const track = threadRef.value.el
  const lead = rootRef.value.clientWidth * NEEDLE_LEAD * progress.enter
  threadRef.value.setProgress((lead + progress.pan * (track.scrollWidth - lead)) / track.scrollWidth)
}

onMounted(async () => {
  if (prefersReducedMotion()) return
  const { gsap, ScrollTrigger } = await loadGsap()
  if (disposed) return

  media = gsap.matchMedia()
  media.add('(max-width: 767px)', () => {
    ScrollTrigger.create({
      trigger: rootRef.value,
      start: 'top 45%',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => threadRef.value.setProgress(self.progress),
    })
  })
  media.add('(min-width: 768px)', () => {
    ScrollTrigger.create({
      trigger: rootRef.value,
      start: 'top 45%',
      end: 'top top',
      scrub: true,
      onUpdate: (self) => {
        progress.enter = self.progress
        draw()
      },
    })
  })
  media.add('(min-width: 768px)', () => {
    const track = threadRef.value.el
    const distance = () => track.scrollWidth - rootRef.value.clientWidth
    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: rootRef.value,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: PAN_SCRUB,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress.pan = self.progress
          draw()
        },
      },
    })
    refreshTriggers(ScrollTrigger)
  })
})

onBeforeUnmount(() => {
  disposed = true
  media?.revert()
  media = null
})
</script>
