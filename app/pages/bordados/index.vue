<template>
  <CatalogList :categoria="categoria" :obras="obras" :intro="DESCRIPTION" />
</template>

<script setup>
import { categoriaPorSlug } from '~/constants/CATEGORIAS'

definePageMeta({ layout: false })

const DESCRIPTION = 'Bordados originales sobre lino y telas vintage. Mirá cada obra con medidas, año y precio.'

useSeoMeta({
  title: 'Bordados contemporáneos',
  description: DESCRIPTION,
  ogDescription: DESCRIPTION,
})

const categoria = categoriaPorSlug('bordados')
const obras = await useCategoria(categoria.slug)
useSmoothScroll()
</script>
