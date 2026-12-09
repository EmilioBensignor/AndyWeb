# Andy Loisch · sitio web

Sitio de Andy Loisch, artista textil de Buenos Aires: bordados, ropa intervenida e inspiraciones. El contenido sale de Supabase y lo carga Andy desde el panel (`../PcmAndy`). Dominio: `https://www.andyloisch.com.ar`.

## Stack

Nuxt 4 (SSR), Vue 3 en JS, Tailwind CSS v4 (CSS-first), GSAP + ScrollTrigger, Lenis, `@nuxtjs/supabase`, `@nuxt/image`, `@nuxt/fonts`, `@nuxtjs/seo`. Gestor: pnpm. Deploy: Vercel.

## Correr en local

```bash
pnpm install
CI=1 pnpm nuxt dev --port 3456
```

Para probar en el celu: sumar `--host 0.0.0.0` y entrar con la IP local de la Mac. Build: `pnpm build`.

## Variables de entorno

En `.env` (local) y en Vercel:

| Variable | Para qué |
|---|---|
| `SUPABASE_URL` | Proyecto de Supabase |
| `SUPABASE_KEY` | Anon key (la web solo lee) |
| `NUXT_PUBLIC_GA_ID` | GA4 (`G-XXXX`). Opcional: sin ella no se carga analytics |

## Deploy

Vercel (proyecto `andy-web`) con el preset de Nuxt. En Vercel las fotos pasan por el optimizador de imágenes de Vercel; en local se sirven tal cual. Checklist completo para pasar a producción: [`docs/deploy.md`](docs/deploy.md).

## Estructura

```
app/
  pages/          /, /bordados, /ropa-intervenida (listado y ficha), /inspiraciones
  components/     home/, catalog/, layout/, thread/
  composables/    datos (useObras, useInspiraciones), GSAP, Lenis, analytics
  constants/      categorías, rutas, video del hero, collage del cierre
  plugins/        GA4, scroll restoration
  assets/main.css tokens y estilos globales
server/api/       sitemap dinámico y un endpoint solo de dev
public/           logo, favicon, llms.txt, imágenes locales
docs/             plan, SEO, deploy y SQL aplicados en Supabase
```

## Más documentación

- [`CLAUDE.md`](CLAUDE.md): referencia completa (rutas, componentes, datos, decisiones de diseño).
- [`docs/plan-rediseno.md`](docs/plan-rediseno.md): estado y pendientes.
- [`docs/seo.md`](docs/seo.md): SEO, medición y velocidad.
- [`docs/deploy.md`](docs/deploy.md): checklist de producción.
- [`docs/sql/`](docs/sql/): cambios de base, en orden.
