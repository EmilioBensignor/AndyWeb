import { serverSupabaseClient } from '#supabase/server'
import { slugDeCategoria } from '~~/app/constants/CATEGORIAS'

export default defineSitemapEventHandler(async (event) => {
  const supabase = await serverSupabaseClient(event)
  const { data, error: err } = await supabase
    .from('obras')
    .select('slug, titulo, updated_at, categoria:categorias(nombre), imagenes:obras_imagenes(url, posicion, es_principal)')
  if (err) throw createError({ statusCode: 500, statusMessage: err.message })

  return (data || []).map((obra) => {
    const imagenes = [...(obra.imagenes || [])].sort((a, b) => (b.es_principal - a.es_principal) || ((a.posicion ?? 0) - (b.posicion ?? 0)))
    return {
      loc: `/${slugDeCategoria(obra.categoria?.nombre)}/${obra.slug}`,
      lastmod: obra.updated_at,
      images: imagenes.map((imagen) => ({ loc: imagen.url, title: obra.titulo })),
    }
  })
})
