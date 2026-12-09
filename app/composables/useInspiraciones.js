export function useInspiraciones() {
  return useAsyncData('inspiraciones:all', async () => {
    const supabase = useSupabaseClient()
    const [inspiraciones, colores] = await Promise.all([
      supabase.from('inspiraciones').select('id, imagen_url, colores:inspiraciones_colores(color_id)').order('created_at', { ascending: false }),
      supabase.from('colores').select('id, nombre, codigo_hex').order('posicion'),
    ])
    const err = inspiraciones.error || colores.error
    if (err) throw createError({ statusCode: 500, statusMessage: err.message })
    const items = (inspiraciones.data || []).map((inspiracion) => ({
      id: inspiracion.id,
      imagen: inspiracion.imagen_url,
      colores: (inspiracion.colores || []).map((color) => color.color_id),
    }))
    return {
      inspiraciones: items,
      colores: (colores.data || [])
        .map((color) => ({ id: color.id, nombre: color.nombre, hex: color.codigo_hex, cantidad: items.filter((item) => item.colores.includes(color.id)).length }))
        .filter((color) => color.cantidad),
    }
  }, { default: () => ({ inspiraciones: [], colores: [] }) })
}
