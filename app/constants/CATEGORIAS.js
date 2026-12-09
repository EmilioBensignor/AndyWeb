export const CATEGORIAS = [
  { slug: 'bordados', nombre: 'Bordados', singular: 'Bordado', plural: 'bordados' },
  { slug: 'ropa-intervenida', nombre: 'Ropa intervenida', singular: 'Ropa intervenida', plural: 'prendas' },
]

export const CATEGORIA_POR_DEFECTO = 'bordados'

export const FORMATOS = [
  { value: 'pequeno', label: 'Pequeño formato' },
  { value: 'grande', label: 'Gran formato' },
  { value: 'objeto', label: 'Objeto' },
]

export function categoriaPorSlug(slug) {
  return CATEGORIAS.find((categoria) => categoria.slug === slug)
}

export function slugDeCategoria(nombre) {
  return CATEGORIAS.find((categoria) => categoria.nombre === nombre)?.slug || CATEGORIA_POR_DEFECTO
}
