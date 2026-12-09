<template>
  <section class="lg:h-[calc(100dvh-6.5rem)] lg:min-h-144 flex flex-col justify-center relative gutter pt-28 md:pt-36 lg:pt-36 mac:pt-32 pb-14 md:pb-28 lg:pb-10">
    <div class="w-full max-w-sitio lg:min-h-0 flex lg:grid lg:flex-1 flex-col lg:grid-cols-2 lg:grid-rows-1 items-center gap-14 md:gap-20 lg:gap-12 mx-auto">
      <div class="w-full lg:min-w-0 lg:flex lg:items-center lg:self-stretch lg:@container-size">
        <div ref="collageRef" class="w-full lg:w-[min(100cqw,120cqh,46rem)] max-w-sm md:max-w-md lg:max-w-none aspect-5/6 lg:aspect-6/5 relative z-0 mx-auto">
          <figure class="w-[60%] lg:w-[41%] absolute top-[14%] lg:top-[9%] left-[18%] lg:left-[23%] z-10 -rotate-3">
            <div class="bg-white shadow-[0_24px_40px_-14px_rgba(25,25,25,0.5)] p-2.5 md:p-3.5 pb-12 md:pb-16">
              <div class="relative">
                <button type="button" class="w-full block cursor-zoom-in" aria-label="Ampliar foto de Andy Loisch" :disabled="editing" @click="zoom = 0">
                  <NuxtImg src="/images/home/Andy-Loisch-Desktop.jpg" alt="Andy Loisch en su taller" sizes="80vw lg:40vw" loading="lazy" decoding="async" class="w-full aspect-3/4 block object-cover" />
                </button>
                <span class="absolute inset-1.5 md:inset-2 border-2 border-dashed border-light/80 pointer-events-none" aria-hidden="true" />
              </div>
            </div>
            <figcaption class="absolute bottom-2.5 md:bottom-4 inset-x-0 font-mano text-2xl md:text-3xl -rotate-2 px-5 md:px-7">Andy Loisch</figcaption>
          </figure>

          <div v-for="(strip, index) in strips" :key="index" :class="[strip.over ? 'z-20' : 'z-0', editing && 'cursor-move touch-none', editing && selected === index && 'outline-2 outline-dashed outline-primary']" :style="stripStyle(strip)" class="absolute drop-shadow-[0_6px_8px_rgba(25,25,25,0.3)] strip" aria-hidden="true"
            @pointerdown="startDrag($event, index)" @pointermove="drag" @pointerup="dragging = null" @wheel="tweak($event, index)">
            <div :style="{ backgroundImage: `url('/images/backgrounds/${strip.image}.webp')`, backgroundPosition: strip.focus }" class="size-full bg-cover torn" />
          </div>
        </div>
      </div>

      <div class="w-full lg:min-w-0 flex flex-col items-start gap-5 md:gap-8 mac:gap-5 relative z-10 pl-8 md:pl-12 lg:pl-0 xl:pl-44">
        <i data-stitch data-vertical data-no-wave data-no-loop class="absolute top-0 left-0 lg:-left-8 xl:-left-32" />
        <h2 class="font-serif text-5xl md:text-8xl lg:text-5xl xxl:text-6xl font-light leading-[0.95] tracking-tight lg:whitespace-nowrap">Sigamos el hilo</h2>
        <p class="max-w-[36ch] text-lg md:text-xl leading-relaxed">
          Escribime para ver una obra de cerca, encargar una pieza o intervenir esa prenda que no querés soltar.
        </p>
        <NuxtLink :to="ROUTE_NAMES.INSTAGRAM" target="_blank" rel="noopener"
          class="group flex items-center gap-4 relative bg-primary hover:bg-secondary rounded-xl shadow-[0_14px_24px_-12px_rgba(91,18,18,0.7)] text-lg md:text-xl text-light font-medium -rotate-1 hover:rotate-0 active:scale-[0.97] transition-[background-color,rotate,scale] duration-300 ease-out pl-6 md:pl-7 pr-7 md:pr-9 py-4 md:py-5">
          <i data-stitch="flat" data-no-loop class="xl:hidden absolute top-1/2 -left-8 md:-left-12 lg:-left-8 -mt-12" />
          <i data-stitch="heart" data-no-loop class="max-xl:hidden absolute top-1/2 -left-34 -mt-3" />
          <span class="absolute inset-1.5 border-2 border-dashed border-light/70 rounded-lg pointer-events-none" aria-hidden="true" />
          <i data-stitch data-no-loop class="size-3 shrink-0 bg-light rounded-full" aria-hidden="true" />
          Escribime por Instagram
        </NuxtLink>
      </div>
    </div>

    <Teleport v-if="editing" to="body">
      <div class="w-72 flex flex-col gap-2 fixed right-4 bottom-4 z-100 bg-dark rounded-xl text-sm text-light p-4">
        <p>Editando <b>{{ breakpoint }}</b>{{ selected === null ? '' : `, tira ${selected + 1} (${strips[selected].image})` }}</p>
        <p class="text-light/60">Arrastrá para mover. Rueda: girar. Shift + rueda: ancho. Alt + rueda: alto.</p>
        <div v-if="selected !== null" class="flex flex-wrap gap-2">
          <button type="button" class="bg-light/15 hover:bg-light/25 rounded px-2 py-1" @click="cycle('image', IMAGES)">Textura</button>
          <button type="button" class="bg-light/15 hover:bg-light/25 rounded px-2 py-1" @click="cycle('focus', FOCUS)">Encuadre: {{ strips[selected].focus }}</button>
          <button type="button" class="bg-light/15 hover:bg-light/25 rounded px-2 py-1" @click="strips[selected].over = !strips[selected].over">{{ strips[selected].over ? 'Encima' : 'Detrás' }}</button>
        </div>
        <button type="button" class="bg-primary hover:bg-secondary rounded font-medium px-3 py-2" @click="save">{{ saveLabel }}</button>
      </div>
    </Teleport>
    <GalleryLightbox v-model="zoom" :images="['/images/home/Andy-Loisch-Desktop.jpg']" alt="Andy Loisch en su taller" />
  </section>
</template>

<script setup>
import { ROUTE_NAMES } from '~/constants/ROUTE_NAMES'
import { CIERRE_TEXTURAS } from '~/constants/CIERRE_TEXTURAS'

const IMAGES = ['Textura-1', 'Textura-2', 'Textura-3', 'Textura-4']
const FOCUS = ['left', 'center', 'right']

const route = useRoute()

const collageRef = ref(null)
const zoom = ref(null)
const strips = ref(structuredClone(CIERRE_TEXTURAS))
const selected = ref(null)
const dragging = ref(null)
const breakpoint = ref('mobile')
const saveLabel = ref('Guardar en CIERRE_TEXTURAS.js')

const editing = computed(() => import.meta.dev && route.query.editar !== undefined)

function currentBreakpoint() {
  breakpoint.value = window.matchMedia('(min-width: 1080px)').matches ? 'desktop' : 'mobile'
  return breakpoint.value
}

function round(value) {
  return Math.round(value * 10) / 10
}

function startDrag(event, index) {
  if (!editing.value) return
  selected.value = index
  event.currentTarget.setPointerCapture(event.pointerId)
  const box = strips.value[index][currentBreakpoint()]
  dragging.value = { box, startX: event.clientX, startY: event.clientY, x: box.x, y: box.y, rect: collageRef.value.getBoundingClientRect() }
}

function drag(event) {
  const state = dragging.value
  if (!state) return
  state.box.x = round(state.x + (event.clientX - state.startX) / state.rect.width * 100)
  state.box.y = round(state.y + (event.clientY - state.startY) / state.rect.height * 100)
}

function tweak(event, index) {
  if (!editing.value) return
  event.preventDefault()
  event.stopPropagation()
  selected.value = index
  const box = strips.value[index][currentBreakpoint()]
  const step = Math.sign(event.deltaY || event.deltaX)
  if (event.shiftKey) box.w = round(box.w - step)
  else if (event.altKey) box.h = round(box.h - step * 0.5)
  else box.rotate = round(box.rotate + step)
}

function cycle(key, options) {
  const strip = strips.value[selected.value]
  strip[key] = options[(options.indexOf(strip[key]) + 1) % options.length]
}

async function save() {
  await $fetch('/api/dev/cierre-texturas', { method: 'POST', body: strips.value })
  saveLabel.value = 'Guardado'
  setTimeout(() => { saveLabel.value = 'Guardar en CIERRE_TEXTURAS.js' }, 1500)
}

function stripStyle({ mobile, desktop }) {
  return {
    '--x': `${mobile.x}%`, '--y': `${mobile.y}%`, '--w': `${mobile.w}%`, '--h': `${mobile.h}%`, '--r': `${mobile.rotate}deg`,
    '--lg-x': `${desktop.x}%`, '--lg-y': `${desktop.y}%`, '--lg-w': `${desktop.w}%`, '--lg-h': `${desktop.h}%`, '--lg-r': `${desktop.rotate}deg`,
  }
}
</script>

<style scoped>
.strip {
  width: var(--w);
  height: var(--h);
  top: var(--y);
  left: var(--x);
  rotate: var(--r);
}

@media (min-width: 1080px) {
  .strip {
    width: var(--lg-w);
    height: var(--lg-h);
    top: var(--lg-y);
    left: var(--lg-x);
    rotate: var(--lg-r);
  }
}

.torn {
  clip-path: polygon(0% 8%, 6% 0%, 14% 6%, 23% 1%, 31% 7%, 42% 2%, 51% 8%, 60% 1%, 71% 6%, 80% 0%, 90% 7%, 100% 2%, 98% 52%, 100% 94%, 91% 100%, 82% 93%, 70% 99%, 61% 92%, 49% 100%, 38% 94%, 27% 100%, 17% 93%, 8% 99%, 0% 92%, 2% 50%);
}

.tape {
  -webkit-mask: linear-gradient(90deg, transparent 0 2px, #000 2px calc(100% - 2px), transparent 0);
  mask: linear-gradient(90deg, transparent 0 2px, #000 2px calc(100% - 2px), transparent 0);
}
</style>
