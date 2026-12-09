const MOBILE_SCROLL_MAX = 600

export async function loadGsap() {
  const { gsap } = await import('gsap')
  const { ScrollTrigger } = await import('gsap/ScrollTrigger')
  gsap.registerPlugin(ScrollTrigger)
  if (isMobileScroll()) ScrollTrigger.defaults({ scroller: document.getElementById('scroll-container') })
  return { gsap, ScrollTrigger }
}

export function refreshTriggers(ScrollTrigger) {
  ScrollTrigger.sort()
  ScrollTrigger.refresh()
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function hasFinePointer() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

export function isMobileScroll() {
  return window.matchMedia(`(max-width: ${MOBILE_SCROLL_MAX}px)`).matches && !!document.getElementById('scroll-container')
}

export function scrollBox() {
  const box = document.getElementById('scroll-container')
  return box && getComputedStyle(box).overflowY === 'auto' ? box : null
}
