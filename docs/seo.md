# SEO, medición y conversión · Andy Loisch

Auditoría contra producción (`curl` del HTML servido + robots + sitemap), 2026-11-09. Va junto con el paso 4 del plan: la web nueva se publica con todo esto resuelto, no después.

> Estado al 2026-12-09: todo lo de "Antes de publicar" está resuelto en código (ver `../CLAUDE.md`, sección SEO y medición). Lo del día del deploy está en `docs/deploy.md`. Esta auditoría queda como registro de lo que tenía el sitio viejo.

## Arquitectura nueva

| URL | Qué es | Reemplaza |
|---|---|---|
| `/` | Home (`/v4`) | `/` |
| `/bordados` | Listado de bordados | `/obras`, `/obras?categoria=...` |
| `/bordados/[slug]` | Ficha de un bordado | `/obras/[slug]` |
| `/ropa-intervenida` | Listado de prendas | (nuevo) |
| `/ropa-intervenida/[slug]` | Ficha de una prenda | (nuevo) |
| `/inspiraciones` | Galería con filtro por color | `/inspiraciones` |

Redirects 301 en `routeRules`, un solo salto: `/obras` → `/bordados` y `/obras/:slug` → `/bordados/:slug` (las 25 de hoy son bordados). Una obra pedida en la categoría equivocada (`/ropa-intervenida/cosmico`) redirige a la buena; un slug que no existe devuelve **404 real**.

## Lo que encontré

| # | Problema | Evidencia | Impacto | Fix |
|---|---|---|---|---|
| 1 | Dominio canónico al revés | Vercel manda `andyloisch.com.ar` → `www` (301), pero `site.url`, canonical, og:url, JSON-LD y sitemap dicen sin `www`. Cada URL que Google lee apunta a una que redirige | Alto | **Decidido: `www`** (es lo que Vercel ya sirve, cero cambios de infraestructura). `site.url` ya apunta a `https://www.andyloisch.com.ar` |
| 2 | Cadena de dos saltos | `http://andyloisch.com.ar` → `https://andyloisch.com.ar` (308) → `https://www...` (301) | Medio | Se arregla solo con el #1 |
| 3 | robots.txt roto | Línea `Sitemap: https://andyloisch.com.ar/www.andyloisch.com.ar/sitemap.xml` (URL inválida) más otra al dominio que redirige. Viene de `public/_robots.txt` | Medio | Borrar `_robots.txt`, que lo genere `@nuxtjs/robots` con `site.url` correcto |
| 4 | Sitemap con 3 URLs | Solo `/`, `/obras`, `/inspiraciones`. Las 25 fichas no están. Y las 3 apuntan al dominio que redirige | Alto | Source dinámico desde Supabase (`server/api/__sitemap__/urls.js`) con cada ficha, `lastmod` = `updated_at` y la foto principal como `image:image` |
| 5 | Soft 404 | `/obras/no-existe` responde **200** con título "No Existe \| Andy Loisch" e `index, follow` | Alto | `throw createError({ statusCode: 404 })` cuando la obra no existe |
| 6 | El contenido no sale por SSR | Las fichas tienen ~180 caracteres de texto en el HTML servido: el único `<h1>` es "ANDY LOISCH" del header, el título de la obra, la descripción y las fotos no están. Listados igual (`ClientOnly`) | Alto | Ya previsto en el paso 4: todo por `useAsyncData`. Para Google hoy las fichas son páginas vacías |
| 7 | Dos `<h1>` por página | El logo del header es `<h1>` en todas las páginas | Medio | Logo como `<a>`/`<p>`; un `<h1>` por página con el nombre de la obra o de la sección |
| 8 | Description repetida | Todas las internas usan la description por default del sitio | Medio | Description propia por página (ver tabla de abajo) |
| 9 | og:image rota y faltante | La del home (`/images/home-Andy-Loisch.png`) da **404**; las internas no tienen ninguna. Al compartir una obra por WhatsApp no sale foto | Alto para conversión | og:image de la home sana; en cada ficha, la foto principal. `@nuxtjs/og-image` está instalado pero apagado (pide `@nuxt/fonts` ≥ 0.13): o se actualiza o se saca y se usa la foto directa, que para obra es mejor |
| 10 | Títulos sin keyword y duplicando marca | Home: "Andy Loisch \| Artista Bordadora Argentina \| Andy Loisch". Ficha: "Cosmico \| Andy Loisch" (sin tilde, slug capitalizado) | Medio | Ver tabla de abajo |
| 11 | Schema genérico | Solo `WebSite` + `WebPage`. No hay `Person` (Andy), ni obras | Medio | Ver Schemas |
| 12 | Sin analytics | No hay GA4, GTM ni ningún tracker en el HTML servido. Hoy no se sabe cuánta gente entra ni cuántos van a Instagram | Alto para el objetivo | Ver Medición |
| 13 | Sin Search Console verificado | No hay `google-site-verification` en el head (puede estar verificado por DNS: confirmarlo) | Alto | Propiedad de dominio por DNS, enviar sitemap |
| 14 | Sin `llms.txt` | 404 | Bajo | Texto plano: quién es Andy, qué hace, dónde, cómo contactarla |
| 15 | Imágenes por `/_vercel/image` a `w=1921&q=100` para SVG | El logo y los íconos SVG pasan por el optimizador | Bajo | SVG directo, `<NuxtImg>` solo para fotos |

## Títulos y descriptions

Formato `keyword | Andy Loisch`, con barra, sin raya.

| Página | Title | Description (idea) |
|---|---|---|
| `/` | Andy Loisch \| Artista textil y bordadora argentina | Bordados y ropa intervenida hechos a mano por Andy Loisch en Buenos Aires. Obras únicas, por encargo y a la venta. |
| `/bordados` | Bordados contemporáneos \| Andy Loisch | Bordados originales sobre lino y telas vintage. Mirá cada obra con medidas, año y precio. |
| `/ropa-intervenida` | Ropa intervenida y bordada a mano \| Andy Loisch | Prendas únicas intervenidas con bordado a mano. |
| `/inspiraciones` | Inspiraciones por color \| Andy Loisch | De dónde salen las obras: texturas, colores y referencias. |
| Ficha | {Título} · Bordado {año} \| Andy Loisch | {Descripción de la obra}. {ancho} × {alto} cm. {Precio o "Consultá el precio"}. |

Las descriptions finales las ajusta Lio. Ojo con "Buenos Aires": asumo que es donde vive y trabaja Andy, confirmar.

## Schemas (JSON-LD con `useSchemaOrg`, ya viene en `@nuxtjs/seo`)

- **Sitio**: `Person` (Andy Loisch, `jobTitle` "Artista textil", `sameAs` Instagram y cualquier otro perfil, `image`, `address` ciudad) como identidad del `WebSite`.
- **Listados**: `CollectionPage` + `ItemList` con cada obra, y `BreadcrumbList`.
- **Ficha**: `VisualArtwork` con `name`, `image` (todas las fotos), `artform` "Bordado" o "Ropa intervenida", `artMedium` (de la descripción), `width`/`height` como `QuantitativeValue` en cm (si hay), `dateCreated`, `creator` → la `Person`. Si tiene precio: `offers` con `Offer` en USD y `availability` InStock. Más `BreadcrumbList`.

No inventar: si una obra no tiene medidas o precio, el schema no los lleva.

## Medición: qué cuenta como conversión

El sitio no vende online: convierte cuando alguien **consulta por una obra**. Hoy el único canal es Instagram y no se mide.

1. **GA4** con un plugin propio (`plugins/analytics.client.js`, sin `@nuxt/scripts`), que carga `gtag.js` en `requestIdleCallback` para no pegarle al LCP. Lio crea la propiedad y pasa el `G-XXXX` (va en `.env`, nunca hardcodeado).
2. Eventos, todos con `obra_slug` y `categoria` cuando aplica:

| Evento | Cuándo | ¿Key event? |
|---|---|---|
| `consultar_obra` | Click en el CTA de consulta de una ficha | Sí, el principal |
| `click_instagram` | Cualquier link a Instagram (header, cierre, ficha) | Sí |
| `view_obra` | Se abre una ficha | No |
| `filtro_color` | Filtro en inspiraciones | No |
| `share_obra` | Botón compartir (no está hecho) | No |

3. UTMs en el link de la bio de Instagram (`?utm_source=instagram&utm_medium=bio`) para separar ese tráfico.
4. Search Console vinculado a GA4.
5. Vercel Web Analytics como respaldo sin cookies (un toggle en el dashboard, gratis en Hobby).

## Conversión (lo que más mueve)

- **CTA en cada ficha**, no solo en el cierre del home: "Consultar por esta obra". Hoy la ficha no tiene ninguno.
- **Solo Instagram** (Lio, 2026-11-09): el CTA de la ficha abre el perfil y se mide como `consultar_obra`. Para que Andy sepa de qué obra le hablan, el CTA dice "Consultar por «{obra}» en Instagram" y la ficha muestra el nombre bien visible.
- Precio visible o "Consultar" (ya decidido), junto al CTA.
- Fichas con foto grande, todas las fotos, medidas y año arriba del fold en mobile.

## Orden de trabajo

1. Antes de publicar (dentro del paso 4): #1, #3, #4, #5, #6, #7, títulos y descriptions, redirects, og:image, schemas, GA4 con eventos.
2. El día del deploy: Search Console (propiedad de dominio, enviar sitemap, inspeccionar `/`, `/bordados` y dos fichas), Rich Results Test sobre una ficha, opengraph.to sobre una ficha.
3. A las dos semanas: cobertura en Search Console (las 25 fichas indexadas, los 301 de `/obras` reconocidos), primeros números de `consultar_obra`.
4. Después: `llms.txt`, Perfil de Negocio de Google si Andy da clases o recibe en taller, y textos propios por obra (la palanca real: hoy casi todas dicen "Bordado e intervención textil con hilo y telas vintage").

## Pendiente de Lio

- ID de GA4: Lio crea la propiedad y lo pasa. El código lo lee de `NUXT_PUBLIC_GA_ID`.
- Verificar Search Console (propiedad de dominio, por DNS) el día del deploy.

## Velocidad y Supabase (medido 2026-11-09)

La base no es el cuello de botella: cada consulta responde en unos 100 ms y trae 30 a 40 KB. El peso está en las fotos.

| Hallazgo | Evidencia | Fix |
|---|---|---|
| Las 126 inspiraciones son PNG con extensión `.webp` | 2,5 MB de mediana, 325 MB en total, 1000px. El compresor viejo pedía webp al canvas y Safari devuelve PNG en silencio | PCM corregido (cae a jpg). Recomprimir las 126 en el mismo path: quedarían en ~100 KB cada una, sin tocar la base |
| Cache corto en Storage | `cache-control: public, max-age=3600` en lo viejo | Las que sube el PCM nuevo van con un año. Las recomprimidas también |
| Las fotos de las obras miden 690px | 63 webp reales, todas de 690px | Resuelto en 2026-12: fotos nuevas de la fotógrafa y de Drive, guardadas a 3000px JPEG (SQL 09/10) |
| Sin transformaciones de Supabase | `render/image` da 403 (es del plan Pro) | En la web, `<NuxtImg>` con el provider de Vercel sobre el host de Supabase: redimensiona, sirve AVIF y cachea en el edge. Sumar el host a `image.domains` |
| Cada visita consulta Supabase | Las páginas se renderizan en cada request | `routeRules` con `swr: 600` en home, listados y fichas: lo que cargue Andy aparece en 10 minutos como mucho |
| FK sin índice | `obras_imagenes.obra_id`, `obras.categoria_id`, `inspiraciones_colores.color_id` | Índices aditivos. Con este volumen la ganancia es mínima, pero el advisor de Supabase los marca |
