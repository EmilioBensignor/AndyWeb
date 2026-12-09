export function useSmoothScroll() {
  let lenis = null
  let killTicker = null
  let disposed = false

  onMounted(async () => {
    if (prefersReducedMotion() || isMobileScroll()) return

    const { gsap, ScrollTrigger } = await loadGsap()
    const Lenis = (await import('lenis')).default
    if (disposed) return

    lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    killTicker = () => gsap.ticker.remove(raf)

    window.__lenis = lenis

    await document.fonts.ready
    if (!disposed) ScrollTrigger.refresh()
  })

  onBeforeUnmount(() => {
    disposed = true
    killTicker?.()
    lenis?.destroy()
    lenis = null
    delete window.__lenis
  })
}
