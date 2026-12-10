<template>
  <div class="bg-tela text-dark">
    <LayoutSiteHeader />
    <HomeHero />
    <Thread from-top scroll class="z-10 bg-tela rounded-t-4xl md:rounded-t-[3rem] shadow-[0_-30px_60px_rgba(25,25,25,0.35)] mt-[-100dvh] motion-reduce:mt-0">
      <HomeFrase />
    </Thread>
    <HomeObras :obras="destacadas" class="z-10" />
    <Thread scroll class="z-10 bg-tela">
      <HomeCategorias :obras="obras" />
      <HomeCierre />
    </Thread>
    <LayoutSiteFooter />
    <LayoutSiteCursor />
  </div>
</template>

<script setup>
definePageMeta({ layout: false })

const DESCRIPTION = 'Bordados y ropa intervenida hechos a mano por Andy Loisch en Buenos Aires. Obras únicas, por encargo y a la venta.'

useSeoMeta({
  title: 'Artista textil y bordadora argentina',
  description: DESCRIPTION,
  ogDescription: DESCRIPTION,
  ogImage: '/images/home/Andy-Loisch-OG-Hero.jpg',
  twitterCard: 'summary_large_image',
})

const FEATURED_COUNT = 10

const { data: obras } = await useObras()
useSmoothScroll()

const destacadas = computed(() => {
  const disponibles = obras.value.filter((obra) => !obra.vendida)
  const elegidas = disponibles.filter((obra) => obra.destacada).sort((a, b) => (a.destacadaOrden ?? 999) - (b.destacadaOrden ?? 999))
  return (elegidas.length ? elegidas : disponibles).slice(0, FEATURED_COUNT)
})
</script>
