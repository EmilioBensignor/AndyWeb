<template>
  <div ref="wrapRef" class="thread relative">
    <svg class="size-full absolute inset-0 pointer-events-none overflow-visible" aria-hidden="true">
      <defs>
        <mask :id="maskId" maskUnits="userSpaceOnUse" x="-500" y="-500" width="100000" height="100000">
          <path ref="maskRef" fill="none" stroke="white" stroke-width="10" />
        </mask>
      </defs>
      <g :mask="`url(#${maskId})`" fill="none" stroke-linecap="round" stroke-dasharray="12 9">
        <use :href="`#${maskId}-path`" class="stroke-dark/25" stroke-width="3.4" transform="translate(0.8 1.4)" />
        <path :id="`${maskId}-path`" ref="threadRef" :class="TONES[tone].thread" stroke-width="3" />
        <use :href="`#${maskId}-path`" class="stroke-white/45" stroke-width="1" stroke-dasharray="1.6 2.4 1.6 2.4 1.6 11.4" transform="translate(-0.4 -0.5)" />
      </g>
      <ThreadNeedle ref="needleRef" class="opacity-0" />
    </svg>
    <slot />
  </div>
</template>

<script setup>
const props = defineProps({
  tone: { type: String, default: 'primary' },
  fromTop: { type: Boolean, default: false },
  scroll: { type: Boolean, default: false },
})

const TONES = {
  primary: { thread: 'stroke-primary' },
  light: { thread: 'stroke-light' },
}
const WAVE_EVERY = 300
const WAVE_MAX = 64
const LOOP_MIN = 300
const LOOP_RADIUS = 26
const EDGE = 12
const TURN_RADIUS = 90
const NEEDLE_SCALE = 1.5
const DOWN = { x: 0, y: 1 }
const RING_SPREAD = { x: 1.1, y: 1.3 }
const RING_GROW = { x: 1.07, y: 1.12 }
const HEART_SCALE = 5.2
const HEART_IN = { x: 0.47, y: -0.88 }
const HEART_OUT = { x: 0.47, y: 0.88 }
const HEART_TIP_STEPS = 6
const HEART_STEPS = 72
const TIP_AT = 0.62
const SAMPLE = 6
const SIDEWAYS = 0.3
const RING_SIDEWAYS = 0.1
const FINISH_SPAN = 0.5

const maskId = useId()

const wrapRef = ref(null)
const maskRef = ref(null)
const threadRef = ref(null)
const needleRef = ref(null)

const state = { progress: 0, length: 0, depth: [], fast: [] }
let stitches = []
let ctx = null
let observer = null
let disposed = false

function offsetWithin(el, ancestor) {
  let x = el.clientWidth / 2
  let y = el.clientHeight / 2
  let node = el
  while (node && node !== ancestor) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent
  }
  return { x, y }
}

function seeded(value) {
  const raw = Math.sin(value * 12.9898 + 4.1) * 43758.5453
  return raw - Math.floor(raw)
}

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y })
const unit = (v) => {
  const length = Math.hypot(v.x, v.y) || 1
  return { x: v.x / length, y: v.y / length }
}

function between(from, to, index, width, noLoop) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  if (length < 160) return []
  const dir = { x: dx / length, y: dy / length }
  const normal = { x: -dir.y, y: dir.x }
  const count = Math.max(1, Math.round(length / WAVE_EVERY))
  const amplitude = Math.min(WAVE_MAX, length * 0.12)
  const loopAt = !noLoop && length > LOOP_MIN ? 1 + Math.floor(seeded(index * 3) * count) : -1
  const points = []
  for (let k = 1; k <= count; k++) {
    const t = k / (count + 1)
    const side = (k + index) % 2 ? 1 : -1
    const reach = amplitude * (0.55 + seeded(index * 7 + k) * 0.45) * side
    const point = {
      x: Math.max(EDGE, Math.min(width - EDGE, from.x + dx * t + normal.x * reach)),
      y: from.y + dy * t + normal.y * reach,
    }
    if (k === loopAt) {
      const radius = LOOP_RADIUS * (0.8 + seeded(index + k) * 0.6)
      const fits = point.x - radius * 2 > EDGE && point.x + radius * 2 < width - EDGE
      if (fits) point.loop = { radius, side: -side }
    }
    points.push(point)
  }
  return points
}

function withTurns(nodes) {
  const out = []
  nodes.forEach((node, i) => {
    out.push(node)
    const next = nodes[i + 1]
    if (!node.flat || !next || next.flat) return
    const dir = unit(sub(node, nodes[i - 1]))
    const toNext = unit(sub(next, node))
    if (dir.x * toNext.x + dir.y * toNext.y > -0.2) return
    const side = dir.x * toNext.y - dir.y * toNext.x > 0 ? 1 : -1
    const perp = { x: -dir.y * side, y: dir.x * side }
    out.push({
      x: node.x + dir.x * TURN_RADIUS + perp.x * TURN_RADIUS,
      y: node.y + dir.y * TURN_RADIUS + perp.y * TURN_RADIUS,
      tangent: perp,
    })
  })
  return out
}

function withTangents(nodes) {
  return nodes.map((node, i) => {
    if (node.tangent) return node
    const prev = nodes[i - 1] || node
    const next = nodes[i + 1] || node
    if (node.flat) return { ...node, tangent: unit(sub(node, prev)) }
    if (next.flat) return { ...node, tangent: unit(sub(next, node)) }
    return { ...node, tangent: unit(sub(next, prev)) }
  })
}

function loopArcs(node) {
  const { radius, side } = node.loop
  const normal = { x: -node.tangent.y * side, y: node.tangent.x * side }
  const opposite = { x: node.x + normal.x * radius * 2, y: node.y + normal.y * radius * 2 }
  const sweep = -normal.x * node.tangent.y + normal.y * node.tangent.x > 0 ? 1 : 0
  return ` A${radius} ${radius} 0 0 ${sweep} ${opposite.x} ${opposite.y} A${radius} ${radius} 0 0 ${sweep} ${node.x} ${node.y}`
}

function segment(from, to, width) {
  if (to.flat) return ` L${to.x} ${to.y}`
  const reach = Math.hypot(to.x - from.x, to.y - from.y) / 3
  const inside = (x) => Math.max(EDGE, Math.min(width - EDGE, x))
  const c1 = { x: inside(from.x + from.tangent.x * reach), y: from.y + from.tangent.y * reach }
  const c2 = { x: inside(to.x - to.tangent.x * reach), y: to.y - to.tangent.y * reach }
  return ` C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${to.x} ${to.y}`
}

function toAnchor(el) {
  const anchor = {
    ...offsetWithin(el, el.closest('.thread')),
    flat: el.dataset.stitch === 'flat',
    noLoop: el.hasAttribute('data-no-loop'),
    noWave: el.hasAttribute('data-no-wave'),
    ...(el.hasAttribute('data-vertical') && { tangent: DOWN }),
    el,
  }
  if (el.dataset.stitch === 'heart') return { ...anchor, tangent: HEART_IN, noLoop: true, noWave: true, heart: true }
  if (el.dataset.stitch !== 'ring') return anchor
  const rx = el.clientWidth / 2 * RING_SPREAD.x
  const ry = el.clientHeight / 2 * RING_SPREAD.y
  return { ...anchor, x: anchor.x + rx, tangent: DOWN, noLoop: true, noWave: true, ring: { rx, ry } }
}

function ringLaps(node) {
  const { rx, ry } = node.ring
  const cx = node.x - rx
  const outer = { rx: rx * RING_GROW.x, ry: ry * RING_GROW.y }
  const outerCy = node.y - ry + outer.ry
  return { rx, ry, cx, cy: node.y, outer, outerCy }
}

function ringArcs(node) {
  const { rx, ry, cx, cy, outer, outerCy } = ringLaps(node)
  const inner = `A${rx} ${ry} 0 0 1`
  return ` ${inner} ${cx} ${cy + ry} ${inner} ${cx - rx} ${cy} ${inner} ${cx} ${cy - ry} A${outer.rx} ${outer.ry} 0 0 1 ${cx + outer.rx} ${outerCy}`
}

function ringExit(node) {
  const { cx, outer, outerCy } = ringLaps(node)
  return { x: cx + outer.rx, y: outerCy, tangent: DOWN }
}

function heartPath(node) {
  let d = ''
  for (let step = 1; step <= HEART_STEPS; step++) {
    if (step < HEART_TIP_STEPS || (step > HEART_STEPS - HEART_TIP_STEPS && step < HEART_STEPS)) continue
    const t = Math.PI - (step / HEART_STEPS) * Math.PI * 2
    const x = 16 * Math.sin(t) ** 3
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    d += ` L${node.x + x * HEART_SCALE} ${node.y - (y + 17) * HEART_SCALE}`
  }
  return d
}

function buildPath() {
  const wrap = wrapRef.value
  const width = wrap.clientWidth
  const anchors = [...wrap.querySelectorAll('[data-stitch]')].filter((el) => el.offsetParent).map(toAnchor)
  if (props.fromTop) {
    const startX = parseFloat(getComputedStyle(wrap).getPropertyValue('--thread-start-x'))
    anchors.unshift({ x: Number.isNaN(startX) ? width / 2 : startX, y: 0, tangent: DOWN })
  }
  if (anchors.length < 2) return

  const raw = [anchors[0]]
  for (let i = 1; i < anchors.length; i++) {
    if (!anchors[i].flat && !anchors[i].noWave) raw.push(...between(anchors[i - 1], anchors[i], i, width, anchors[i].noLoop))
    raw.push(anchors[i])
  }
  const nodes = withTangents(withTurns(raw))

  stitches = []
  state.fast = []
  let d = `M${nodes[0].x} ${nodes[0].y}`
  if (nodes[0].el) stitches.push({ el: nodes[0].el, at: 0 })
  for (let i = 0; i < nodes.length - 1; i++) {
    d += segment(nodes[i].ring ? ringExit(nodes[i]) : nodes[i].heart ? { ...nodes[i], tangent: HEART_OUT } : nodes[i], nodes[i + 1], width)
    if (nodes[i + 1].loop) d += loopArcs(nodes[i + 1])
    if (nodes[i + 1].ring) {
      maskRef.value.setAttribute('d', d)
      const start = maskRef.value.getTotalLength()
      d += ringArcs(nodes[i + 1])
      maskRef.value.setAttribute('d', d)
      state.fast.push([start, maskRef.value.getTotalLength()])
    }
    if (nodes[i + 1].heart) d += heartPath(nodes[i + 1])
    if (nodes[i + 1].el) {
      maskRef.value.setAttribute('d', d)
      stitches.push({ el: nodes[i + 1].el, at: maskRef.value.getTotalLength() })
    }
  }
  threadRef.value.setAttribute('d', d)
  maskRef.value.setAttribute('d', d)
  state.length = maskRef.value.getTotalLength()
  maskRef.value.style.strokeDasharray = state.length
  state.depth = depthTable()
}

function depthTable() {
  const table = []
  let previous = maskRef.value.getPointAtLength(0)
  let depth = previous.y
  for (let at = 0; at <= state.length; at += SAMPLE) {
    const point = maskRef.value.getPointAtLength(at)
    const sideways = state.fast.some(([start, end]) => at >= start && at <= end) ? RING_SIDEWAYS : SIDEWAYS
    depth = Math.max(depth + Math.hypot(point.x - previous.x, point.y - previous.y) * sideways, point.y)
    table.push(depth)
    previous = point
  }
  return table
}

function followScroll() {
  const line = window.innerHeight * TIP_AT - wrapRef.value.getBoundingClientRect().top
  const { depth } = state
  let low = 0
  let high = depth.length
  while (low < high) {
    const mid = (low + high) >> 1
    if (depth[mid] <= line) low = mid + 1
    else high = mid
  }
  const followed = Math.min(1, (low * SAMPLE) / state.length)
  const box = scrollBox()
  const scrolled = box ? box.scrollTop : window.scrollY
  const maxScroll = box ? box.scrollHeight - box.clientHeight : document.documentElement.scrollHeight - window.innerHeight
  const finishSpan = window.innerHeight * FINISH_SPAN
  const finish = Math.max(0, Math.min(1, (scrolled - (maxScroll - finishSpan)) / finishSpan))
  setProgress(followed + (1 - followed) * finish)
}

function render() {
  if (!state.length) return
  const drawn = state.length * state.progress
  maskRef.value.style.strokeDashoffset = state.length - drawn
  const tip = maskRef.value.getPointAtLength(drawn)
  const back = maskRef.value.getPointAtLength(Math.max(drawn - 2, 0))
  const angle = Math.atan2(tip.y - back.y, tip.x - back.x) * 180 / Math.PI
  needleRef.value.$el.setAttribute('transform', `translate(${tip.x} ${tip.y}) rotate(${angle}) scale(${NEEDLE_SCALE})`)
  needleRef.value.$el.style.opacity = state.progress > 0.001 && state.progress < 0.999 ? 1 : 0
  stitches.forEach((stitch) => stitch.el.toggleAttribute('data-stitched', drawn >= stitch.at - 1))
}

function setProgress(progress) {
  state.progress = Math.max(0, Math.min(1, progress))
  render()
}

onMounted(async () => {
  await nextTick()
  buildPath()
  setProgress(prefersReducedMotion() ? 1 : 0)

  observer = new ResizeObserver(() => {
    buildPath()
    render()
  })
  observer.observe(wrapRef.value)

  if (!props.scroll || prefersReducedMotion()) return
  const { gsap, ScrollTrigger } = await loadGsap()
  if (disposed) return

  ctx = gsap.context(() => {
    ScrollTrigger.create({
      trigger: wrapRef.value,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: followScroll,
      onRefresh: followScroll,
      onLeave: () => setProgress(1),
      onLeaveBack: () => setProgress(0),
    })
  }, wrapRef.value)
})

onBeforeUnmount(() => {
  disposed = true
  observer?.disconnect()
  ctx?.revert()
  ctx = null
})

defineExpose({ setProgress, el: wrapRef })
</script>
