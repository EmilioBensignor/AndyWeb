<template>
  <CatalogList :categoria="categoria" :obras="obras" :intro="DESCRIPTION" />
</template>

<script setup>
import { categoriaPorSlug } from '~/constants/CATEGORIAS'

definePageMeta({ layout: false })

const DESCRIPTION = 'Prendas únicas intervenidas con bordado a mano por Andy Loisch.'

useSeoMeta({
  title: 'Ropa intervenida y bordada a mano',
  description: DESCRIPTION,
  ogDescription: DESCRIPTION,
})

const categoria = categoriaPorSlug('ropa-intervenida')
const obras = await useCategoria(categoria.slug)
useSmoothScroll()
</script>
