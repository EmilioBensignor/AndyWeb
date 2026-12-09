export default {
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 0 }
    window.__lenis?.scrollTo(0, { immediate: true, force: true })
    const box = document.getElementById('scroll-container')
    if (box) box.scrollTop = 0
    return { top: 0 }
  },
}
