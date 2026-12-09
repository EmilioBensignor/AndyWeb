<template>
  <div v-if="active" class="fixed top-0 left-0 z-100 pointer-events-none" aria-hidden="true">
    <div ref="ballRef" class="w-8 h-10 absolute -top-5 -left-4 opacity-0">
      <svg ref="spinRef" class="size-full overflow-visible drop-shadow-[0_4px_4px_rgba(25,25,25,0.35)]" viewBox="0 0 32 40" fill="none">
        <defs>
          <linearGradient :id="`${uid}-hilo`" x1="7" x2="25" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#5b1212" />
            <stop offset="0.28" stop-color="#d9464c" />
            <stop offset="0.45" stop-color="#a91f25" />
            <stop offset="1" stop-color="#4a0d0f" />
          </linearGradient>
          <linearGradient :id="`${uid}-madera`" x1="2" x2="30" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#8a6234" />
            <stop offset="0.35" stop-color="#e2bb84" />
            <stop offset="1" stop-color="#7a5328" />
          </linearGradient>
        </defs>
        <ellipse cx="16" cy="35" rx="14" ry="4" :fill="`url(#${uid}-madera)`" />
        <rect x="2" y="33" width="28" height="2" :fill="`url(#${uid}-madera)`" />
        <rect x="7" y="6" width="18" height="28" :fill="`url(#${uid}-hilo)`" />
        <g class="stroke-[#3a0809]/45" stroke-width="0.5">
          <path v-for="n in 13" :key="n" :d="`M7 ${6 + n * 2.1}Q16 ${7.6 + n * 2.1} 25 ${5.4 + n * 2.1}`" />
        </g>
        <g class="stroke-white/25" stroke-width="0.4">
          <path v-for="n in 6" :key="n" :d="`M10 ${8 + n * 4.3}Q13 ${8.6 + n * 4.3} 15 ${7.9 + n * 4.3}`" />
        </g>
        <ellipse cx="16" cy="33" rx="14" ry="4" :fill="`url(#${uid}-madera)`" stroke="#6b4720" stroke-width="0.5" />
        <rect x="2" y="5" width="28" height="2" :fill="`url(#${uid}-madera)`" />
        <ellipse cx="16" cy="7" rx="14" ry="4" class="fill-[#7a5328]" />
        <ellipse cx="16" cy="5" rx="14" ry="4" :fill="`url(#${uid}-madera)`" stroke="#6b4720" stroke-width="0.5" />
        <ellipse cx="16" cy="5" rx="9" ry="2.5" class="stroke-[#6b4720]/40" stroke-width="0.5" />
        <ellipse cx="16" cy="5" rx="2.6" ry="1.1" class="fill-[#4a3014]" />
      </svg>
    </div>
  </div>
</template>

<script setup>
const HOVER_TARGETS = 'a, button, [role="button"]'
const SWAY = 2.2
const MAX_SWAY = 35
const HOVER_TILT = 18

const uid = useId()

const active = ref(false)
const ballRef = ref(null)
const spinRef = ref(null)

let gsapRef = null
let moveX = null
let moveY = null
let lastX = null
let settle = null
let hovering = false
let disposed = false

function onMove(event) {
  const { clientX: x, clientY: y } = event
  if (lastX === null) {
    gsapRef.set(ballRef.value, { x, y })
    gsapRef.to(ballRef.value, { opacity: 1, duration: 0.3 })
  }
  moveX(x)
  moveY(y)
  const rotate = Math.max(-MAX_SWAY, Math.min(MAX_SWAY, (x - (lastX ?? x)) * SWAY))
  gsapRef.to(spinRef.value, { rotate, duration: 0.45, ease: 'power2.out', overwrite: true })
  lastX = x
  clearTimeout(settle)
  settle = setTimeout(() => gsapRef.to(spinRef.value, { rotate: hovering ? HOVER_TILT : 0, duration: 1.2, ease: 'elastic.out(1, 0.35)', overwrite: true }), 120)

  const over = !!event.target.closest?.(HOVER_TARGETS)
  if (over === hovering) return
  hovering = over
  gsapRef.to(spinRef.value, { rotate: over ? HOVER_TILT : 0, duration: 1.2, ease: 'elastic.out(1, 0.35)', overwrite: true })
}

function onLeave() {
  lastX = null
  gsapRef.to(ballRef.value, { opacity: 0, duration: 0.2 })
}

onMounted(async () => {
  if (!hasFinePointer()) return
  const { gsap } = await loadGsap()
  if (disposed) return
  gsapRef = gsap
  active.value = true
  await nextTick()
  moveX = gsap.quickTo(ballRef.value, 'x', { duration: 0.25, ease: 'power3.out' })
  moveY = gsap.quickTo(ballRef.value, 'y', { duration: 0.25, ease: 'power3.out' })
  document.documentElement.classList.add('has-cursor')
  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
})

onBeforeUnmount(() => {
  disposed = true
  clearTimeout(settle)
  document.documentElement.classList.remove('has-cursor')
  window.removeEventListener('pointermove', onMove)
  document.documentElement.removeEventListener('pointerleave', onLeave)
})
</script>
