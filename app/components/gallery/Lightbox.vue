<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div v-if="modelValue !== null" class="h-dvh flex flex-col fixed inset-0 z-70 bg-dark text-light touch-none overflow-hidden" role="dialog" aria-modal="true" :aria-label="alt" data-lenis-prevent>
        <div class="flex justify-end p-4">
          <button type="button" class="size-12 flex justify-center items-center bg-light hover:bg-light/85 rounded-full text-dark active:scale-90 transition-[background-color,scale] duration-200 cursor-pointer"
            aria-label="Cerrar" @click="close">
            <svg class="size-4" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m1.5 1.5 7 7M8.5 1.5l-7 7" /></svg>
          </button>
        </div>
        <div class="min-h-0 flex flex-1 justify-center items-center relative px-4 md:px-12" @click.self="close">
          <NuxtImg :key="images[modelValue]" :src="images[modelValue]" sizes="100vw" :alt="alt" draggable="false"
            class="max-w-full max-h-full object-contain select-none transition-transform duration-300 ease-out"
            :class="zoomed ? 'scale-250 cursor-zoom-out' : 'cursor-zoom-in'" :style="{ transformOrigin: `${origin.x}% ${origin.y}%` }"
            @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" />
        </div>
        <div class="h-20 flex justify-center items-center gap-6 shrink-0">
          <template v-if="images.length > 1 && !zoomed">
            <button v-for="paso in [-1, 1]" :key="paso" type="button"
              class="size-12 flex justify-center items-center bg-light hover:bg-light/85 rounded-full text-dark active:scale-90 transition-[background-color,scale] duration-200 cursor-pointer"
              :class="paso > 0 && 'order-last'" :aria-label="paso < 0 ? 'Foto anterior' : 'Foto siguiente'" @click="go(paso)">
              <svg class="size-4" :class="paso < 0 && 'rotate-180'" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 1.5 3.5 3.5-3.5 3.5" /></svg>
            </button>
            <p class="w-12 text-center text-sm text-light/70">{{ modelValue + 1 }} / {{ images.length }}</p>
          </template>
          <p v-else-if="zoomed" class="text-sm text-light/70">Tocá para alejar</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const props = defineProps({
  images: { type: Array, required: true },
  modelValue: { type: Number, default: null },
  alt: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const TAP_TOLERANCE = 6
const ZOOM = 2.5
const SWIPE_MIN = 50

const zoomed = ref(false)
const origin = reactive({ x: 50, y: 50 })
let start = null
let last = null

function close() {
  emit('update:modelValue', null)
}

function go(paso) {
  emit('update:modelValue', (props.modelValue + paso + props.images.length) % props.images.length)
}

function clamp(value) {
  return Math.min(100, Math.max(0, value))
}

function aim(event) {
  if (event.pointerType === 'mouse') {
    origin.x = clamp((event.clientX / window.innerWidth) * 100)
    origin.y = clamp((event.clientY / window.innerHeight) * 100)
    return
  }
  const rect = event.currentTarget.getBoundingClientRect()
  origin.x = clamp(((event.clientX - rect.left) / rect.width) * 100)
  origin.y = clamp(((event.clientY - rect.top) / rect.height) * 100)
}

function onDown(event) {
  start = last = { x: event.clientX, y: event.clientY }
  event.currentTarget.setPointerCapture(event.pointerId)
}

function onMove(event) {
  if (!zoomed.value) return
  if (event.pointerType === 'mouse') return aim(event)
  if (!last) return
  const rect = event.currentTarget.getBoundingClientRect()
  origin.x = clamp(origin.x - ((event.clientX - last.x) / rect.width) * 100 * ZOOM / (ZOOM - 1))
  origin.y = clamp(origin.y - ((event.clientY - last.y) / rect.height) * 100 * ZOOM / (ZOOM - 1))
  last = { x: event.clientX, y: event.clientY }
}

function onUp(event) {
  if (!start) return
  const from = start
  const moved = Math.hypot(event.clientX - from.x, event.clientY - from.y)
  start = last = null
  const dx = event.clientX - from.x
  if (!zoomed.value && props.images.length > 1 && Math.abs(dx) > SWIPE_MIN && Math.abs(dx) > Math.abs(event.clientY - from.y)) return go(dx < 0 ? 1 : -1)
  if (moved > TAP_TOLERANCE) return
  if (!zoomed.value) aim(event)
  zoomed.value = !zoomed.value
}

function onKey(event) {
  if (props.modelValue === null) return
  if (event.key === 'Escape') close()
  else if (event.key === 'ArrowLeft' && props.images.length > 1) go(-1)
  else if (event.key === 'ArrowRight' && props.images.length > 1) go(1)
}

watch(() => props.modelValue, (value) => {
  zoomed.value = false
  if (value === null) window.__lenis?.start()
  else window.__lenis?.stop()
})

onMounted(() => window.addEventListener('keydown', onKey))

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.__lenis?.start()
})
</script>

<style scoped>
.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.25s ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}
</style>
