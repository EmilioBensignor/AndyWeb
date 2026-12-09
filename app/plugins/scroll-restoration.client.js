export default defineNuxtPlugin(() => {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  const box = scrollBox()
  if (box) box.scrollTop = 0
})
