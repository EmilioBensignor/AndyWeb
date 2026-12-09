<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div v-if="modelValue !== null" class="h-dvh flex justify-center items-center fixed inset-0 z-70 bg-dark/95 touch-none overflow-hidden"
        role="dialog" aria-modal="true" :aria-label="alt" data-lenis-prevent @click.self="close">
        <img :key="images[modelValue]" :src="src(images[modelValue])" :alt="alt"
          class="max-w-full max-h-full object-contain select-none transition-transform duration-300 ease-out p-4 md:p-12"
          :class="zoomed ? 'scale-250 cursor-zoom-out' : 'cursor-zoom-in'" :style="{ transformOrigin: `${origin.x}% ${origin.y}%` }" draggable="false"
          @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp">
        <button type="button" class="size-12 flex justify-center items-center absolute top-4 right-4 bg-light/10 hover:bg-light/20 rounded-full text-light active:scale-90 transition-[background-color,scale] duration-200 cursor-pointer"
          aria-label="Cerrar" @click="close">
          <svg class="size-4" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="m1.5 1.5 7 7M8.5 1.5l-7 7" /></svg>
        </button>
        <template v-if="images.length > 1 && !zoomed">
          <button v-for="paso in [-1, 1]" :key="paso" type="button"
            class="size-12 flex justify-center items-center absolute top-1/2 -translate-y-1/2 bg-light/10 hover:bg-light/20 rounded-full text-light active:scale-90 transition-[background-color,scale] duration-200 cursor-pointer"
            :class="paso < 0 ? 'left-4' : 'right-4'" :aria-label="paso < 0 ? 'Foto anterior' : 'Foto siguiente'" @click="go(paso)">
            <svg class="size-4" :class="paso < 0 && 'rotate-180'" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 1.5 3.5 3.5-3.5 3.5" /></svg>
          </button>
          <p class="absolute bottom-5 left-1/2 -translate-x-1/2 text-sm text-light/70">{{ modelValue + 1 }} / {{ images.length }}</p>
        </template>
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

const img = useImage()

const TAP_TOLERANCE = 6
const ZOOM = 2.5

const zoomed = ref(false)
const origin = reactive({ x: 50, y: 50 })
let start = null
let last = null

function src(url) {
  return img(url, { width: 1920, quality: 85 })
}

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
  const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y)
  start = last = null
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
