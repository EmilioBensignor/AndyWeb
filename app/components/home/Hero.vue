<template>
  <div ref="trackRef" class="h-[310dvh] motion-reduce:h-dvh relative">
    <section class="w-full h-dvh sticky top-0 bg-tela text-dark overflow-hidden">
      <div class="size-full relative">
        <svg ref="lineRef" data-line class="hero-line w-full h-1/2 absolute bottom-0 left-0 overflow-visible" fill="none" stroke-linecap="round" stroke-dasharray="12 9" aria-hidden="true">
          <path :d="linePath" class="stroke-dark/25" stroke-width="3.4" transform="translate(0.8 1.4)" />
          <path :d="linePath" class="stroke-primary" stroke-width="3" />
          <path :d="linePath" class="stroke-white/45" stroke-width="1" stroke-dasharray="1.6 2.4 1.6 2.4 1.6 11.4" transform="translate(-0.4 -0.5)" />
        </svg>
        <div ref="videoRef" class="hero-video size-full absolute inset-0">
          <HomeHeroVideo />
          <div ref="shadeRef" class="absolute inset-0 bg-dark opacity-30" />
        </div>
        <div ref="ringRef" class="hoop size-[54vmin] mac:size-[48vmin] absolute inset-0 top-8 mac:top-28 m-auto" aria-hidden="true">
          <img src="/images/home/Bastidor-Andy-Loisch.webp" alt="" width="1308" height="1400" decoding="async" fetchpriority="high" class="w-[115.96%] max-w-none absolute top-[-16.09%] left-[-7.94%]">
        </div>
        <h1 class="size-full grid grid-cols-1 lg:grid-cols-[1fr_64vmin_1fr] mac:grid-cols-[1fr_56vmin_1fr] grid-rows-[1fr_64vmin_1fr] lg:grid-rows-1 relative z-10 font-serif text-6xl iph:text-7xl lg:text-6xl xl:text-8xl min-[1920px]:text-9xl font-light leading-none tracking-tight pt-8 mac:pt-28">
          <span ref="firstRef" class="self-end lg:self-center justify-self-center lg:justify-self-end pb-8 lg:pb-0 lg:pr-10">
            <span data-intro class="block">Andy</span>
          </span>
          <span ref="lastRef" class="row-start-3 lg:row-start-1 lg:col-start-3 self-start lg:self-center justify-self-center lg:justify-self-start pt-16 lg:pt-0 lg:pl-10">
            <span data-intro class="block">Loisch</span>
          </span>
        </h1>
        <div ref="metaRef" class="w-full absolute bottom-0 left-0 z-10 gutter pb-5 md:pb-8">
          <div class="max-w-sitio flex flex-col lg:flex-row lg:justify-between items-center gap-1.5 lg:gap-6 text-center eyebrow mx-auto">
            <p>Arte textil bordado a mano</p>
            <p>Buenos Aires</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const OPEN_SCROLL = 1.1
const SWING_X = 20

const trackRef = ref(null)
const videoRef = ref(null)
const shadeRef = ref(null)
const ringRef = ref(null)
const firstRef = ref(null)
const lastRef = ref(null)
const metaRef = ref(null)
const lineRef = ref(null)
const linePath = ref('')

let ctx = null
let disposed = false

const startRadius = () => ringRef.value.offsetWidth * 0.48
const endRadius = () => Math.hypot(window.innerWidth, window.innerHeight) / 2 + 60
const openDistance = () => window.innerHeight * OPEN_SCROLL

function traceLine() {
  const box = lineRef.value.getBoundingClientRect()
  const cx = box.width / 2
  const root = document.documentElement.style
  if (window.matchMedia('(min-width: 1080px)').matches) {
    linePath.value = `M${cx} 0 V${box.height}`
    root.removeProperty('--thread-start-x')
    return
  }
  const word = lastRef.value.firstElementChild.getBoundingClientRect()
  const x = SWING_X
  const start = Math.max(8, ringRef.value.getBoundingClientRect().bottom - box.top - ringRef.value.offsetWidth * 0.3)
  const reach = Math.max(start + 24, word.top - box.top - 6)
  const pull = (reach - start) * 0.5
  linePath.value = `M${cx} 0 V${start} C${cx} ${start + pull} ${x} ${reach - pull} ${x} ${reach} V${box.height}`
  root.setProperty('--thread-start-x', `${x}px`)
}

onMounted(async () => {
  traceLine()
  window.addEventListener('resize', traceLine)
  document.fonts.ready.then(() => !disposed && traceLine())
  if (prefersReducedMotion()) return
  const { gsap, ScrollTrigger } = await loadGsap()
  if (disposed) return

  ctx = gsap.context(() => {
    gsap.from('[data-intro]', { yPercent: 35, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 })
    gsap.from(ringRef.value, { scale: 0.92, opacity: 0, duration: 1.2, ease: 'power3.out' })
    gsap.fromTo('[data-line]', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power2.inOut', delay: 0.7 })

    const horizontal = window.matchMedia('(min-width: 1080px)').matches
    const spread = horizontal ? { x: (i) => (i ? 60 : -60) } : { y: (i) => (i ? 40 : -40) }

    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: trackRef.value,
        start: 'top top',
        end: () => `+=${openDistance()}`,
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
      .fromTo(videoRef.value, { '--r': () => `${startRadius()}px` }, { '--r': () => `${endRadius() * 1.1}px`, duration: 1 }, 0)
      .to(ringRef.value, { scale: () => (endRadius() / startRadius()) * 1.1, duration: 1 }, 0)
      .to([firstRef.value, lastRef.value], { opacity: 0, duration: 0.35, ...spread }, 0)
      .to(metaRef.value, { opacity: 0, duration: 0.25 }, 0)

    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: trackRef.value,
        start: () => `top+=${openDistance()} top`,
        end: 'bottom bottom',
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
      .to(shadeRef.value, { opacity: 0.65 }, 0)

    refreshTriggers(ScrollTrigger)
  }, trackRef.value)
})

onBeforeUnmount(() => {
  disposed = true
  window.removeEventListener('resize', traceLine)
  document.documentElement.style.removeProperty('--thread-start-x')
  ctx?.revert()
  ctx = null
})
</script>

<style scoped>
.hoop {
  will-change: transform;
  filter: drop-shadow(0 1.6vmin 2.2vmin rgb(25 25 25 / 0.35)) drop-shadow(0 0.3vmin 0.4vmin rgb(25 25 25 / 0.3));
}

.hero-video {
  --shift: 1rem;
  clip-path: circle(var(--r, 25.92vmin) at 50% calc(50% + var(--shift, 0px)));
}

@media (min-width: 1280px) and (max-height: 900px) {
  .hero-video {
    --r: 23.04vmin;
    --shift: 3.5rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .hero-line {
    clip-path: inset(0% 0% 100% 0%);
  }
}
</style>
