<template>
  <CatalogDetail :categoria="categoria" :obra="obra" />
</template>

<script setup>
import { categoriaPorSlug } from '~/constants/CATEGORIAS'

definePageMeta({ layout: false })

const categoria = categoriaPorSlug('ropa-intervenida')
const obra = await useFicha(categoria.slug)
const img = useImage()

useSeoMeta({
  title: () => `${obra.value.titulo} · ${categoria.singular} ${obra.value.anio}`,
  description: () => descripcionDeFicha(obra.value),
  ogImage: () => img(obra.value.imagen, { width: 1280, quality: 80 }),
  ogType: 'article',
  twitterCard: 'summary_large_image',
})
useSmoothScroll()
</script>
