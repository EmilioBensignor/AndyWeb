<template>
  <div class="min-h-dvh bg-tela text-dark">
    <LayoutSiteHeader />
    <main class="gutter pt-28 md:pt-40 pb-24 md:pb-32">
      <article class="max-w-sitio grid grid-cols-1 lg:grid-cols-2 items-start gap-8 lg:gap-20 mx-auto">
        <div class="flex flex-col gap-4 order-4 lg:order-none">
          <button type="button" class="w-full block cursor-zoom-in" :aria-label="`Ampliar foto ${activa + 1}`" @click="zoom = activa">
            <span class="max-w-full block relative" :class="activa && 'w-max'" :style="activa ? null : { width: `min(100%, calc(78dvh * ${obra.proporcion}))`, aspectRatio: obra.proporcion }">
              <span class="absolute inset-0 bg-dark/10 animate-pulse" aria-hidden="true" />
              <NuxtImg v-for="(url, index) in obra.imagenes" v-show="activa === index" :key="url" :src="url" sizes="100vw lg:50vw"
                :alt="`${obra.titulo}, ${categoria.singular.toLowerCase()} de Andy Loisch${index ? `, foto ${index + 1}` : ''}`"
                :width="index ? undefined : Math.round(obra.proporcion * 3000)" :height="index ? undefined : 3000" decoding="async" :fetchpriority="index ? 'low' : 'high'"
                class="block relative shadow-[0_24px_40px_-16px_rgba(25,25,25,0.4)]" :class="index ? 'w-auto max-w-full max-h-[78dvh]' : 'size-full object-contain'" />
            </span>
          </button>
          <ul v-if="obra.imagenes.length > 1" class="flex flex-wrap gap-3" aria-label="Fotos de la obra">
            <li v-for="(url, index) in obra.imagenes" :key="url">
              <button type="button" class="size-16 md:size-20 block relative border-2 rounded-sm active:scale-95 transition-[border-color,scale] duration-200 cursor-pointer overflow-hidden"
                :class="activa === index ? 'border-primary' : 'border-transparent hover:border-dark/30'"
                :aria-label="`Ver foto ${index + 1}`" :aria-pressed="activa === index" @click="activa = index">
                <span class="absolute inset-0 bg-dark/10 animate-pulse" aria-hidden="true" />
                <NuxtImg :src="url" alt="" width="160" height="160" fit="cover" loading="lazy" decoding="async" class="size-full relative object-cover" />
              </button>
            </li>
          </ul>
        </div>

        <div class="contents lg:flex flex-col gap-8 lg:sticky lg:top-32">
          <NuxtLink :to="`/${categoria.slug}`" class="w-max order-1 lg:order-none text-base text-dark hover:text-primary transition-colors duration-200 py-2 -my-2">
            ← Volver a {{ categoria.nombre }}
          </NuxtLink>
          <h1 class="order-2 lg:order-none font-serif text-5xl iph:text-6xl md:text-7xl mac:text-6xl font-light leading-[0.95] tracking-tight wrap-break-word">{{ obra.titulo }}</h1>
          <dl class="grid grid-cols-2 order-3 lg:order-none gap-x-6 gap-y-4 border-y border-dark/15 py-5">
            <div v-for="dato in datos" :key="dato.label" class="flex flex-col gap-1">
              <dt class="text-sm text-dark">{{ dato.label }}</dt>
              <dd class="text-lg font-medium">{{ dato.value }}</dd>
            </div>
          </dl>
          <p v-if="obra.descripcion" class="max-w-[52ch] order-5 lg:order-none text-lg leading-relaxed whitespace-pre-line">{{ obra.descripcion }}</p>
          <NuxtLink :to="ROUTE_NAMES.INSTAGRAM" target="_blank" rel="noopener" data-evento="consultar_obra" :data-obra="obra.slug" :data-categoria="categoria.slug"
            class="flex justify-center lg:justify-start self-start items-center gap-4 order-6 lg:order-none bg-primary hover:bg-secondary rounded-full text-lg text-light font-medium active:scale-[0.97] transition-[background-color,scale] duration-200 ease-out px-7 py-4">
            <span class="size-3 shrink-0 bg-light rounded-full" aria-hidden="true" />
            <span class="lg:hidden">Consultar</span>
            <span class="max-lg:hidden">Consultar por «{{ obra.titulo }}» en Instagram</span>
          </NuxtLink>
        </div>
      </article>
    </main>
    <GalleryLightbox v-model="zoom" :images="obra.imagenes" :alt="`${obra.titulo}, ${categoria.singular.toLowerCase()} de Andy Loisch`" />
    <LayoutSiteFooter />
    <LayoutSiteCursor />
  </div>
</template>

<script setup>
import { ROUTE_NAMES } from '~/constants/ROUTE_NAMES'
import { FORMATOS } from '~/constants/CATEGORIAS'

const props = defineProps({
  categoria: { type: Object, required: true },
  obra: { type: Object, required: true },
})

const site = useSiteConfig()

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: computed(() => [
      { name: 'Inicio', item: '/' },
      { name: props.categoria.nombre, item: `/${props.categoria.slug}` },
      { name: props.obra.titulo, item: `/${props.categoria.slug}/${props.obra.slug}` },
    ]),
  }),
  computed(() => artwork(props.obra)),
])

const activa = ref(0)
const zoom = ref(null)

const datos = computed(() => [
  { label: 'Año', value: props.obra.anio },
  props.obra.medidas && { label: 'Medidas', value: props.obra.medidas },
  props.categoria.slug === 'bordados' && props.obra.formato && { label: 'Formato', value: FORMATOS.find((formato) => formato.value === props.obra.formato)?.label },
  { label: 'Precio', value: props.obra.vendida ? 'Vendida' : formatPrecio(props.obra.precio, monedaDe(props.obra)) },
].filter((dato) => dato && dato.value))

function artwork(obra) {
  const centimetros = (value) => ({ '@type': 'QuantitativeValue', value, unitCode: 'CMT' })
  return {
    '@type': 'VisualArtwork',
    name: obra.titulo,
    url: `${site.url}/${props.categoria.slug}/${obra.slug}`,
    image: obra.imagenes,
    description: obra.descripcion || undefined,
    artform: props.categoria.singular,
    dateCreated: obra.anio ? String(obra.anio) : undefined,
    width: obra.ancho ? centimetros(obra.ancho) : undefined,
    height: obra.alto ? centimetros(obra.alto) : undefined,
    creator: { '@id': `${site.url}/#identity` },
    offers: obra.precio == null || obra.vendida ? undefined : {
      '@type': 'Offer',
      price: obra.precio,
      priceCurrency: monedaDe(obra),
      availability: 'https://schema.org/InStock',
      url: `${site.url}/${props.categoria.slug}/${obra.slug}`,
    },
  }
}

watch(() => props.obra.id, () => {
  activa.value = 0
})

onMounted(() => track('view_obra', { obra_slug: props.obra.slug, categoria: props.categoria.slug }))
</script>
