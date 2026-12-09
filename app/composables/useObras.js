import { slugDeCategoria } from '~/constants/CATEGORIAS'

const OBRAS_SELECT = 'id, titulo, slug, descripcion, anio, ancho, alto, precio, formato, vendida, destacada, portada_categoria, destacada_orden, recorte, recorte_categoria, updated_at, categoria:categorias(id, nombre), imagenes:obras_imagenes(url, preview_url, posicion, es_principal, aspect)'

function toNumber(value) {
  return value == null ? null : Number(value)
}

export function useObras() {
  return useAsyncData('obras:all', async () => {
    const supabase = useSupabaseClient()
    const { data, error: err } = await supabase
      .from('obras')
      .select(OBRAS_SELECT)
      .order('created_at', { ascending: false })
    if (err) throw createError({ statusCode: 500, statusMessage: err.message })
    return (data || []).map((obra) => {
      const imagenes = (obra.imagenes || []).map((imagen) => ({ ...imagen, url: (import.meta.dev && imagen.preview_url) || imagen.url })).sort((a, b) => (a.posicion ?? 0) - (b.posicion ?? 0))
      const principal = imagenes.find((imagen) => imagen.es_principal) || imagenes[0]
      const ancho = toNumber(obra.ancho)
      const alto = toNumber(obra.alto)
      const conMedidas = ancho > 0 && alto > 0
      const proporcion = Number(principal?.aspect) || (conMedidas ? ancho / alto : 0.75)
      return {
        id: obra.id,
        titulo: obra.titulo,
        slug: obra.slug,
        descripcion: obra.descripcion,
        anio: obra.anio,
        ancho,
        alto,
        medidas: conMedidas ? `${ancho} × ${alto} cm` : '',
        proporcion,
        aspect: String(proporcion),
        precio: toNumber(obra.precio),
        vendida: obra.vendida,
        destacada: obra.destacada,
        portadaCategoria: obra.portada_categoria,
        destacadaOrden: obra.destacada_orden,
        recorte: obra.recorte,
        recorteCategoria: obra.recorte_categoria,
        formato: obra.formato,
        actualizada: obra.updated_at,
        categoria: obra.categoria?.nombre || '',
        categoriaId: obra.categoria?.id || null,
        categoriaSlug: slugDeCategoria(obra.categoria?.nombre),
        imagen: principal?.url || '',
        imagenes: [principal, ...imagenes.filter((imagen) => imagen !== principal)].filter(Boolean).map((imagen) => imagen.url),
      }
    })
  }, { default: () => [] })
}

export function monedaDe(obra) {
  return obra.categoriaSlug === 'ropa-intervenida' ? 'ARS' : 'USD'
}

export function formatPrecio(precio, moneda = 'USD') {
  if (precio == null) return 'Consultar'
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: moneda, currencyDisplay: moneda === 'ARS' ? 'narrowSymbol' : 'symbol', maximumFractionDigits: 0 }).format(precio)
}

export function descripcionDeFicha(obra) {
  return [
    obra.descripcion ? obra.descripcion.trim().replace(/\.?$/, '.') : `${obra.titulo}, pieza única hecha a mano por Andy Loisch en Buenos Aires.`,
    obra.medidas && `${obra.medidas}.`,
    obra.vendida ? 'Vendida.' : obra.precio == null ? 'Consultá el precio.' : `${formatPrecio(obra.precio, monedaDe(obra))}.`,
  ].filter(Boolean).join(' ')
}

export async function useCategoria(slug) {
  const { data: obras } = await useObras()
  return computed(() => {
    const lista = obras.value.filter((obra) => obra.categoriaSlug === slug && !obra.vendida)
    return slug === 'ropa-intervenida' ? lista.reverse() : lista
  })
}

export async function useFicha(categoriaSlug) {
  const nuxtApp = useNuxtApp()
  const route = useRoute()
  const { data: obras } = await useObras()
  const obra = computed(() => obras.value.find((item) => item.slug === route.params.slug))
  if (!obra.value) throw createError({ statusCode: 404, statusMessage: 'Obra no encontrada', fatal: true })
  if (obra.value.categoriaSlug !== categoriaSlug) {
    await nuxtApp.runWithContext(() => navigateTo(`/${obra.value.categoriaSlug}/${obra.value.slug}`, { redirectCode: 301 }))
  }
  return obra
}
