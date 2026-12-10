const LOAD_TIMEOUT = 4000
const TITLE_DELAY = 100

export default defineNuxtPlugin((nuxtApp) => {
  const { gaId } = useRuntimeConfig().public
  if (!gaId) return

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', gaId)

  const load = () => {
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
    document.head.appendChild(script)
  }
  if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: LOAD_TIMEOUT })
  else setTimeout(load, LOAD_TIMEOUT)

  let firstPage = true
  nuxtApp.hook('page:finish', () => {
    if (firstPage) {
      firstPage = false
      return
    }
    setTimeout(() => track('page_view', { page_path: window.location.pathname, page_title: document.title }), TITLE_DELAY)
  })

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href*="instagram.com"]')
    if (!link) return
    const { evento, obra, categoria } = link.dataset
    if (evento) track(evento, { obra_slug: obra, categoria })
    track('click_instagram', { ubicacion: link.closest('header, footer, section, main')?.tagName.toLowerCase() || 'otro' })
  }, { passive: true })
})
