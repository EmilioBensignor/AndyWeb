<template>
  <section ref="rootRef" class="relative overflow-x-clip pt-32 md:pt-48 pb-24 md:pb-36">
    <div class="max-w-sitio relative mx-auto">
      <div class="relative gutter">
      <i data-stitch data-vertical data-no-wave data-no-loop class="lg:hidden absolute -top-6 right-6 md:right-12" />
      <h2 class="relative font-serif text-4xl iph:text-5xl md:text-7xl xl:text-8xl font-light leading-[1.08] tracking-tight pl-8 md:pl-24">
        <template v-for="(word, index) in WORDS" :key="index">
          <span data-word :data-stitch="word.ring ? 'ring' : undefined" class="inline-block mr-[0.25em]">{{ word.text }}</span>
          <br v-if="word.br" :class="BREAKS[word.br]">
        </template>
      </h2>
      </div>
    </div>
    <div class="flex flex-col gap-2 md:gap-3 relative -rotate-2 pt-24 md:pt-40" aria-hidden="true">
      <i data-stitch data-vertical data-no-wave data-no-loop class="absolute top-1/3 right-[15%]" />
      <div data-track="right" class="w-[300%] h-14 md:h-24 bg-[url('/images/backgrounds/Textura-1.webp')] bg-size-[auto_100%] bg-repeat-x" />
      <div data-track="left" class="w-max flex bg-dark text-light py-1.5 md:py-2">
        <span v-for="n in REPEAT" :key="n" class="font-grotesk text-lg md:text-3xl font-extrabold uppercase whitespace-nowrap pr-10 md:pr-20">Bordo y no desbordo ✕</span>
      </div>
      <div data-track="right" class="w-[300%] h-20 md:h-36 bg-[url('/images/backgrounds/Textura-3.webp')] bg-size-[auto_100%] bg-repeat-x" />
      <div data-track="left" class="w-[300%] h-12 md:h-20 bg-[url('/images/backgrounds/Textura-4.webp')] bg-size-[auto_100%] bg-repeat-x" />
    </div>
    <i data-stitch data-vertical data-no-wave data-no-loop class="absolute bottom-0 right-5 md:right-auto md:left-10" />
  </section>
</template>

<script setup>
const REPEAT = 12
const WORDS = [
  { text: 'Cada' },
  { text: 'obra' },
  { text: 'es', br: 'narrow' },
  { text: 'un', br: 'wide' },
  { text: 'pedacito', br: 'narrow' },
  { text: 'de' },
  { text: 'mi mundo,', ring: true, br: 'both' },
  { text: 'mi' },
  { text: 'esencia,', br: 'narrow' },
  { text: 'mi' },
  { text: 'historia.' },
]
const BREAKS = { narrow: 'lg:hidden', wide: 'max-lg:hidden', both: '' }

const rootRef = ref(null)

let ctx = null
let disposed = false

onMounted(async () => {
  if (prefersReducedMotion()) return
  const { gsap } = await loadGsap()
  if (disposed) return

  ctx = gsap.context(() => {
    const through = { trigger: rootRef.value, start: 'top bottom', end: 'bottom top', scrub: 0.5 }
    gsap.fromTo('[data-track="left"]', { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: through })
    gsap.fromTo('[data-track="right"]', { xPercent: -35 }, { xPercent: 0, ease: 'none', scrollTrigger: through })

    gsap.timeline({ scrollTrigger: { trigger: 'h2', start: 'top 80%', end: 'bottom 55%', scrub: 0.4 } })
      .fromTo('[data-word]', { opacity: 0.12, y: 14 }, { opacity: 1, y: 0, ease: 'none', stagger: 0.3 })
  }, rootRef.value)
})

onBeforeUnmount(() => {
  disposed = true
  ctx?.revert()
  ctx = null
})
</script>

