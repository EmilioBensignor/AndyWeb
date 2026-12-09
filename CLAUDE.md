# CLAUDE.md · Andy Loisch

Sitio de Andy Loisch, artista textil (bordado), mamá de Lio. En producción sigue el sitio viejo (home, `/obras`, `/obras/[slug]` e `/inspiraciones`). El nuevo está terminado en local y sin commitear: home `/`, `/bordados`, `/ropa-intervenida` e `/inspiraciones` (arquitectura y SEO en `docs/seo.md`). Contenido en Supabase (`qbokejuhfietvfmcekaw`), lo carga el PCM (`../PcmAndy`). MCP de Supabase: `supabase-andyloisch`.

Carpeta del cliente: `~/Desktop/Motix/Clientes/Andy/`, con `AndyWeb` (este repo), `PcmAndy` (panel), `andy-videos-originales` (videos del hero), `andy-backup-obras` y `andy-backup-inspiraciones` (backups) y `fotos-nuevas` (originales de las tandas de fotos).

> **Para retomar:** qué falta está en `docs/plan-rediseno.md`, el prompt para un chat nuevo en `docs/prompt-siguiente.md` y el checklist de producción en `docs/deploy.md`. Este archivo guarda reglas y cómo está hecho; el plan guarda qué sigue.

## Reglas del proyecto

- `.vue`: `<template>` → `<script setup>` → `<style scoped>`. JS, sin `lang="ts"`. Cero comentarios salvo `TODO` y `// asumo:`.
- Stack: Nuxt 4, Tailwind v4 CSS-first, GSAP + ScrollTrigger, Lenis, pnpm. Sin Pinia.
- Dev: `CI=1 pnpm nuxt dev --port 3456` (el PCM usa 3457). Para el celu: `--host 0.0.0.0` y la IP local de la Mac. Nada está commiteado desde `1cd9428` (74 archivos entre modificados, borrados y nuevos); git de escritura solo con confirmación de Lio.
- No sacar screenshots salvo pedido: se verifica midiendo el DOM. Lio mira la pantalla y pide ajustes.
- Sin rótulos chicos (eyebrows) arriba de los títulos: Lio los sacó todos. Quedan solo la fila de abajo del hero y el contador de cada categoría.
- Paleta: `light` #F6F1E4 (crema, pedida por Lio), `dark` #191919, `primary` #A91F25 (el hilo), `secondary` #5B1212, `corte` #1E5B45 (base de corte verde), `madera` #C79A5B (bastidor).

## Mapa del repo

```
app/
  app.vue                 #scroll-container > NuxtLayout > NuxtPage (no hay layouts/: todas las páginas usan layout: false)
  router.options.js       scrollBehavior entre páginas
  assets/main.css         tokens, breakpoints, utilidades (gutter, bg-tela, eyebrow), CSS del hilo y del cursor
  pages/                  index, inspiraciones, bordados/{index,[slug]}, ropa-intervenida/{index,[slug]}
  components/
    home/                 Hero, HeroVideo, Frase, Obras, Categorias, Cierre       → <HomeHero>...
    catalog/              List, Detail                                             → <CatalogList>, <CatalogDetail>
    layout/               SiteHeader, SiteFooter, SiteCursor, Logo                 → <LayoutSiteHeader>...
    thread/               Thread, Needle                                           → <Thread>, <ThreadNeedle>
  composables/            useObras, useInspiraciones, useGsap, useSmoothScroll, useAnalytics
  constants/              CATEGORIAS, ROUTE_NAMES, HERO_VIDEO, CIERRE_TEXTURAS
  plugins/                analytics.client, scroll-restoration.client
server/api/
  __sitemap__/urls.js     fichas para el sitemap
  dev/cierre-texturas.post.js   editor del collage del cierre, solo dev
public/                   logo, favicon, llms.txt, images/{home,backgrounds,obras}
docs/                     plan, prompt, seo, deploy, sql/
```

## Rutas

| Ruta | Archivo | Datos | Notas |
|---|---|---|---|
| `/` | `pages/index.vue` | `useObras()` | Hero, frase, carrusel (10 destacadas no vendidas, si no hay ninguna las 10 más nuevas), categorías, cierre. og:image `Andy-Loisch-OG.jpg` (1200×630) |
| `/bordados` | `pages/bordados/index.vue` | `useCategoria('bordados')` | `CatalogList`. Orden `created_at` desc |
| `/bordados/[slug]` | `pages/bordados/[slug].vue` | `useFicha('bordados')` | `CatalogDetail`. Title `{titulo} · Bordado {anio}`, og:image = foto principal |
| `/ropa-intervenida` | `pages/ropa-intervenida/index.vue` | `useCategoria('ropa-intervenida')` | Orden invertido (de la 1 a la 17, pedido de Lio) |
| `/ropa-intervenida/[slug]` | `pages/ropa-intervenida/[slug].vue` | `useFicha('ropa-intervenida')` | Igual que la ficha de bordados |
| `/inspiraciones` | `pages/inspiraciones.vue` | `useInspiraciones()` | Masonry con filtro por color |
| `/obras`, `/obras/**` | `nuxt.config.ts` (`routeRules`) | | 301 a `/bordados` y `/bordados/**` |
| `/sitemap.xml`, `/robots.txt` | `@nuxtjs/seo` | `server/api/__sitemap__/urls.js` | Generados, no hay archivos en `public/` |
| `/?editar` | `HomeCierre` | | Editor del collage, solo con `import.meta.dev` |

Todas las páginas: `definePageMeta({ layout: false })`, ponen `LayoutSiteHeader`, `LayoutSiteFooter` y `LayoutSiteCursor` a mano (las de catálogo, adentro de `CatalogList`/`CatalogDetail`) y llaman `useSmoothScroll()`. Títulos con `useSeoMeta`; el template `%s | Andy Loisch` lo pone `@nuxtjs/seo` desde `site.name`. No hay `app/error.vue`: el 404 usa la página de error por default de Nuxt.

En producción (`$production.routeRules`) home, listados, fichas e inspiraciones van con `swr: 600`: lo que cargue Andy aparece en 10 minutos como mucho.

## Componentes

| Componente | Rol |
|---|---|
| `HomeHero` | Bastidor que se abre con el scroll sobre el video. Detalle en la tabla de la home |
| `HomeHeroVideo` | `<video>` con dos `<source>` (mobile hasta 767px, desktop) y poster, de `constants/HERO_VIDEO.js` |
| `HomeFrase` | Frase con "mi mundo" circulado y las franjas de tela + cinta "Bordo y no desbordo ✕" |
| `HomeObras` | Carrusel con pin sobre la base de corte verde (grilla en mobile) |
| `HomeCategorias` | Lista Bordados / Ropa intervenida con foto flotante en hover |
| `HomeCierre` | Collage (polaroid de Andy + tiras de tela) y CTA a Instagram. Incluye el editor `/?editar` |
| `CatalogList` | Listado de una categoría: título, intro, buscador, subfiltro de formato, filas justificadas, hilo. Schemas `CollectionPage`, `ItemList`, migas |
| `CatalogDetail` | Ficha: galería con miniaturas, datos (año, medidas, formato en bordados, precio), descripción, CTA a Instagram. Schemas `VisualArtwork` y migas. Dispara `view_obra` |
| `LayoutSiteHeader` | Píldora de vidrio fija, nav al centro desde `lg`, botón Instagram; abajo de `lg`, menú en panel lateral (`Teleport`, cierra con Esc y al navegar) |
| `LayoutSiteFooter` | Footer `dark` (`lg:h-26`), nav, Instagram, crédito a Motix |
| `LayoutSiteCursor` | Cursor custom: carretel de hilo (SVG) que se balancea con el movimiento y se inclina 18° sobre links y botones. Solo con puntero fino; agrega `has-cursor` a `<html>` |
| `LayoutLogo` | Logo como máscara CSS de `Andy-Loisch-Logo.svg` (toma `currentColor`) |
| `Thread` | El hilo SVG que une los `[data-stitch]` de su contenido. Detalle abajo |
| `ThreadNeedle` | La aguja de acero que va en la punta del hilo |

## Home (`/`)

Las variantes v1 a v3 se borraron el 2026-11-10 y `/v4` pasó a ser la home (`pages/index.vue`, `layout: false`).

| Sección | Componente | Qué hace |
|---|---|---|
| Hero | `HomeHero` | Bastidor que se abre (foto recortada `Bastidor-Andy-Loisch.webp`, alineada al agujero; el clip del video arranca en `0.48` del ancho y escala igual que el aro para quedar bajo la madera; bajado con `top-8` y `--shift`; scrub sobre un track de `310dvh` con el hero `sticky`, sin pin de GSAP). En los últimos `100dvh` la sección siguiente sube por encima (`-mt-[100dvh]`, borde redondeado y sombra) mientras el hero queda quieto y se oscurece. Abajo de `lg` la línea del hilo sale de atrás del video y baja por la izquierda hacia "Loisch" (`--thread-start-x`, que lee el primer `Thread` con `from-top`). |
| Frase y franjas | `HomeFrase` | Frase con "mi mundo" circulado. Franjas: tres retazos de tela (`Textura-1/3/4.webp`) y una sola cinta de texto. Lio pidió menos texto y más textura. |
| Obras | `HomeObras` | Paneo horizontal con pin sobre base de corte **verde** (la de la mamá de Lio es verde, token `corte`). Las obras cuelgan del hilo. Tamaño por alto en `dvh` (40 a 52, en `mac` 34 a 46) según el ancho en cm (`sizeOf()`: desde 40 cm medium, desde 80 large), no por ancho de pantalla. En mobile (<`md`) no hay paneo: grilla de 2 columnas (`grid-flow-row-dense`): la primera obra a la derecha y la segunda a la izquierda bajada (`mt-14`), 10 obras (`MOBILE_COUNT`) y el hilo en zigzag por los alfileres, manejado por un ScrollTrigger vertical. Cierra con "Seguir explorando" a `/bordados`. |
| Categorías | `HomeCategorias` | Lista con foto flotante en hover (con puntero fino) o miniatura de 80px (touch). **Bordados** y **Ropa intervenida** (`constants/CATEGORIAS.js`); el contador dice "N obras" o "Próximamente". |
| Cierre | `HomeCierre` | Collage: solo Andy va en polaroid (`Andy-Loisch-Desktop.jpg`, epígrafe "Andy Loisch"); el resto es un patchwork de tiras rasgadas (`.torn`): dos detrás de la foto y una cruzando su esquina de abajo (Lio pidió pocas). Posición, tamaño y giro de cada tira se editan en `constants/CIERRE_TEXTURAS.js` (en % del collage, `mobile` y `desktop` desde `lg`) o en el navegador con `/?editar` (solo en dev): arrastrar, rueda para girar, Shift y Alt + rueda para ancho y alto, botones para cambiar textura, encuadre y si va encima o detrás, y "Guardar" reescribe el archivo vía `server/api/dev/cierre-texturas.post.js`. Las texturas miden 1920×164, así que ninguna tira pasa de ~80px de alto (12% del collage en `lg`, 10% abajo), si no se pixelan. Sin obras ni más polaroids (pedido de Lio) y "Sigamos el hilo" con CTA pespunteado a Instagram. Desde `lg`, cierre + footer (`lg:h-26`) miden 100dvh. Desde `lg` son dos columnas iguales: el collage pasa a apaisado (`aspect-6/5`, posiciones propias en `lg:`) y se dimensiona con un container query (`w-[min(100cqw,120cqh,46rem)]`). El título va en una línea; desde `xl` la columna de texto deja `pl-44` para el corazón del hilo. |

### El hilo (`components/thread/Thread.vue`)

- Envuelve un bloque, une sus `[data-stitch]` y se dibuja solo con el scroll (prop `scroll`) o lo maneja el padre con `setProgress()` (expuesto junto con `el`). Props: `tone` (`primary` o `light`), `fromTop` (arranca arriba, en `--thread-start-x` o al centro), `scroll`. Tres tramos en la home: frase (rojo), carrusel (crema sobre el verde) y categorías + cierre (rojo, termina en el botón). Cada tramo arranca donde terminó el anterior.
- **Regla de Lio: ningún hilo está dibujado de antemano.** Todo aparece con el scroll: la línea del hero se dibuja al cargar, el del carrusel arranca en 0 y avanza mientras la sección entra (antes del pin), y cada cruz o nudo (`[data-stitch] > svg`) aparece recién cuando la aguja pasa por ahí (`data-stitched`, CSS en `main.css`).
- El hilo es "juguetón" pero sin puntas: `between()` mete ondas y un rulo redondo (dos arcos SVG) por tramo largo, `withTurns()` agrega una vuelta en U después de cada tramo recto que vuelve para atrás, y cada nodo lleva tangente unitaria con Bézier a un tercio de la cuerda. Medido: giro máximo de 14° cada 4px. Perillas: `WAVE_EVERY`, `WAVE_MAX`, `LOOP_MIN`, `LOOP_RADIUS`, `TURN_RADIUS`.
- Con `scroll`, la punta de la aguja sigue una línea fija al 62% del viewport (`TIP_AT`): `depthTable()` mide cuánto baja el hilo y en los tramos de costado avanza al 30% (`SIDEWAYS`; en el anillo, `RING_SIDEWAYS` 10%). En el último medio viewport de la página se completa solo (`FINISH_SPAN`). Así todos los tramos van a la misma velocidad.
- `data-stitch="ring"`: el hilo entra por la derecha del elemento bajando, da una vuelta y se abre en espiral (`RING_SPREAD`, `RING_GROW`) para salir hacia abajo sin repasarse. Lo usa "mi mundo,", que siempre cierra su línea: los cortes están fijos en `WORDS` de `HomeFrase` (3 líneas desde `lg`, 5 abajo).
- `data-stitch="heart"`: el ancla es la punta. El hilo baja por la izquierda del corazón, pasa por debajo y entra a la punta subiendo vertical (`HEART_IN`, igual que arranca la curva del corazón; si no, se quiebra), da la vuelta entera (curva paramétrica, `HEART_SCALE` 5.2) y sale de la punta bajando hacia la derecha (`HEART_OUT`) hasta el botón: se cruza una sola vez, en la punta. Desde `xl` la columna de texto deja `pl-44` para que el corazón entre entre el hilo que baja y el texto.
- `data-stitch="flat"` une con recta. `data-vertical` fuerza tangente hacia abajo (uniones entre tramos), `data-no-wave` une con una sola curva, `data-no-loop` saca el rulo del tramo que llega a ese punto (usado en el margen izquierdo de la frase). Los `[data-stitch]` ocultos (`offsetParent` null) se ignoran, así el recorrido cambia por breakpoint. Los puntos de control de cada curva se recortan al ancho, el hilo nunca sale de pantalla.
- Recorrido: hero (línea central) → frase (baja, rodea "mi mundo,", cruza a la izquierda detrás de las franjas de tela) → carrusel (una curva por arriba del título, sin rulos entre obras) → categorías (desde `lg` baja por la derecha; abajo, por el margen izquierdo) → cierre (baja por el margen de la columna de texto; desde `xl` hace un corazón y entra al botón). El collage del cierre va en `z-0` (después del SVG en el DOM) para que el hilo pase por debajo de las fotos.
- El hilo del carrusel arranca en 0 cuando la sección llega al 45% del viewport (ScrollTrigger `start: 'top 45%'`); mientras entra, la aguja avanza hasta el 35% del ancho (`NEEDLE_LEAD`) y después sigue al paneo (`draw()` combina los dos progresos).
- El carrusel deja `md:pt-32` arriba para no chocar con el header fijo.
- Se arma en píxeles: `buildPath()` recorre los `[data-stitch]` en orden de DOM y mide con `offsetLeft/offsetTop` (no con `getBoundingClientRect`, para que los transforms de entrada no lo corran). Por eso las anclas se centran con margen negativo y no con `translate`. Se rearma con `ResizeObserver`. La línea se revela con una máscara (`strokeDashoffset`).

Header y footer (`LayoutSiteHeader`, `LayoutSiteFooter`) son estilo nira-bokler: hover de peso con `.enlace-peso`, en `main.css`. Contenedor único `max-w-sitio` (90rem) + `gutter`.

## Bordados y Ropa intervenida

- Páginas finas en `pages/bordados/` y `pages/ropa-intervenida/` (`layout: false`) sobre `CatalogList` y `CatalogDetail` (`components/catalog/`). Los datos salen del mismo `useObras()` del home (key `obras:all`): `useCategoria(slug)` filtra y `useFicha(slug)` busca la obra.
- Ficha: slug inexistente da 404 real; obra de la otra categoría redirige con 301 (`navigateTo` dentro de `nuxtApp.runWithContext`, porque va después de un `await`).
- **Categorías:** `slugDeCategoria()` (`constants/CATEGORIAS.js`) manda `Ropa intervenida` a `ropa-intervenida` y cualquier otra categoría (incluidas las viejas Pequeño formato, Gran formato y Objeto) a `bordados`, así la web anda igual antes y después de la tanda 2 del SQL.
- Listado: título e intro arriba (en fila recién desde `xl`, con el título `shrink-0` para que "Ropa intervenida" no se parta), barra con buscador sin tildes (título, descripción, año) a la izquierda y subfiltro de formato (solo si hay más de uno, de `obras.formato`) a la derecha. Filas justificadas: cada obra lleva `flex: aspect 1 calc(aspect * --fila + --marco)`, así todas las de una fila comparten alto y el ancho sigue la proporción real; un `<li>` final con `grow-[10]` evita que la última fila se estire. Desorden controlado con `OFFSETS` y `TILTS` chicos. El hilo serpentea de lado a lado con una curva suave por tramo (`data-no-wave`, sin rulos): las anclas intermedias salen de `curvas`, una cada `OBRAS_POR_CURVA` obras (máximo `CURVAS_MAX`), repartidas en alto y alternando derecha e izquierda, arranca saliendo de la línea de la barra de filtros, pasa por detrás de las obras y termina metido bajo el footer (`-bottom-28 md:-bottom-40`) para que no quede cortado; los alfileres de cada obra son decorativos, no `[data-stitch]`. Antes pasaba por todas las obras y `depthTable()` sobre ese recorrido trababa la carga. El `<Thread>` lleva `:key` con los ids visibles para rearmarse al filtrar.
- Si una categoría no tiene ninguna obra, `CatalogList` muestra 6 placeholders "Próximamente" con las texturas (`TODO` en el código; hoy no se ven porque las dos categorías tienen obras).
- Orden: Bordados de la más nueva a la más vieja (`created_at` desc); Ropa intervenida al revés, de la 1 a la 17 (pedido de Lio).
- La caja de cada tarjeta usa la proporción real de la foto principal (`obras_imagenes.aspect`, ancho/alto en px, medida con PIL respetando la rotación EXIF el 2026-12-07: `sips` la ignora y da al revés las fotos de iPhone); si falta, la de las medidas en cm y si no, `3 / 4`. Así ninguna foto se recorta. El PCM lo guarda al subir cada foto (`aspectOf()` con `createImageBitmap`).
- Precio en USD en Bordados y en pesos (ARS) en Ropa intervenida: la moneda sale de la categoría (`monedaDe()`), no hay columna. Sin precio dice "Consultar".
- Home: el carrusel muestra las obras con `destacada` (las elige Lio en `/destacadas` del PCM, máximo 10; si no hay ninguna, las 10 más nuevas) y `HomeCategorias` usa la foto de la obra con `portada_categoria` de cada categoría (si no hay, la primera de la categoría).
- Carrusel del inicio: orden por `obras.destacada_orden` y encuadre por `obras.recorte` (`{ aspect, zoom, x, y }`: forma del recuadro, zoom y punto de foco en %), los dos se editan en `/destacadas` del PCM (`ObraEncuadre`). `encuadre()` en `HomeObras` lo aplica con `object-position` + `scale` desde el mismo foco. Solo el carrusel, ni fichas ni listados. La foto de cada categoría en `HomeCategorias` usa `obras.recorte_categoria` (mismo formato), editado en la misma página.
- `obras.vendida` (switch en el PCM): la obra sale del listado y del carrusel, pero la ficha sigue andando por link y en Precio dice "Vendida" (sin `offers` en el schema). El sitemap la sigue incluyendo. Ojo: el contador de `HomeCategorias` sí cuenta las vendidas.
- CTA de ficha: "Consultar por «{obra}» en Instagram", con `data-evento="consultar_obra"`, `data-obra` y `data-categoria` (los lee el plugin de GA4).

## Inspiraciones

- `pages/inspiraciones.vue` (`layout: false`) con `useInspiraciones()` (key `inspiraciones:all`, SSR): trae todas las imágenes (126 al 2026-11) con sus `color_id` y los colores que tienen al menos una.
- Mismo header que el catálogo (título + intro y una barra con carreteles de hilo SVG centrados, uno por color, con el nombre del activo en Caveat). Filtro por un color a la vez, en cliente (dispara `filtro_color`). Muestra de a 24 (`POR_TANDA`) con botón pespunteado "Ver más inspiraciones" (estilo del CTA del cierre, en `dark`); al cambiar de color vuelve a 24. Grilla masonry con `columns-*`; las imágenes llevan `width/height` 1000×1333 (la proporción de 112 de las 126) para reservar lugar.

## Composables

| Archivo | Exporta | Qué hace |
|---|---|---|
| `useObras.js` | `useObras()` | `useAsyncData('obras:all')`: todas las obras con categoría e imágenes, ordenadas por `created_at` desc. Normaliza a `{ id, titulo, slug, descripcion, anio, ancho, alto, medidas, proporcion, aspect, precio, vendida, destacada, portadaCategoria, destacadaOrden, recorte, recorteCategoria, formato, actualizada, categoria, categoriaId, categoriaSlug, imagen, imagenes }`. En dev usa `preview_url` (1200px) en vez de `url` |
| | `useCategoria(slug)` | Obras de una categoría sin vendidas; Ropa intervenida invertida |
| | `useFicha(categoriaSlug)` | Obra por `route.params.slug`; 404 o 301 a la categoría correcta |
| | `monedaDe`, `formatPrecio`, `descripcionDeFicha` | Moneda por categoría, precio en `es-AR` ("Consultar" si es null), description de la ficha |
| `useInspiraciones.js` | `useInspiraciones()` | `useAsyncData('inspiraciones:all')`: inspiraciones con sus colores y colores con cantidad > 0 |
| `useGsap.js` | `loadGsap`, `refreshTriggers`, `prefersReducedMotion`, `hasFinePointer`, `isMobileScroll`, `scrollBox` | GSAP lazy, scroller por default en mobile, helpers de media queries |
| `useSmoothScroll.js` | `useSmoothScroll()` | Lenis en el ticker de GSAP, `window.__lenis`. No corre con reduced motion ni en mobile scroll |
| `useAnalytics.js` | `track(name, params)` | `window.gtag('event', ...)` si GA4 está cargado; si no, no hace nada |

## Constants

| Archivo | Contenido |
|---|---|
| `CATEGORIAS.js` | `CATEGORIAS` (slug, nombre, singular, plural), `CATEGORIA_POR_DEFECTO` (`bordados`), `FORMATOS` (pequeno, grande, objeto), `categoriaPorSlug()`, `slugDeCategoria()` |
| `ROUTE_NAMES.js` | `ROUTE_NAMES` (rutas internas, Instagram, Motix; `OBRAS` quedó sin uso), `NAV_LINKS` (las 3 secciones), `INSTAGRAM_HANDLE` (`@andyloischbordados`) |
| `HERO_VIDEO.js` | URLs de Vercel Blob: `mobile`, `desktop` y `poster` (versión `-v2`) |
| `CIERRE_TEXTURAS.js` | Las 3 tiras del collage del cierre (`image`, `focus`, `over`, `mobile` y `desktop` con `x`, `y`, `w`, `h` en % y `rotate`). Lo reescribe el editor `/?editar` |

## Plugins, router y server

- `plugins/analytics.client.js`: GA4 solo si hay `NUXT_PUBLIC_GA_ID` (`runtimeConfig.public.gaId`). Define `gtag` y carga el script en `requestIdleCallback` (o a los 4 s). `page_view` manual en cada `page:finish` salvo la primera. Un listener global de clicks en links a `instagram.com` dispara `click_instagram` (con `ubicacion`) y, si el link tiene `data-evento`, ese evento con `obra_slug` y `categoria`.
- `plugins/scroll-restoration.client.js`: `history.scrollRestoration = 'manual'` y arranca arriba (ventana y `#scroll-container`).
- `router.options.js` (copiado de `~/Desktop/Motix/web`): con posición guardada (atrás/adelante) la respeta; con hash va al ancla; si no, manda Lenis (`window.__lenis`) y `#scroll-container` a 0 y devuelve `{ top: 0 }`.
- `server/api/__sitemap__/urls.js`: lee obras con `serverSupabaseClient` (anon, así que RLS esconde los borradores) y devuelve `loc` `/{categoria}/{slug}`, `lastmod` = `updated_at` e `images` con todas las fotos. Lo registra `sitemap.sources` en `nuxt.config.ts`.
- `server/api/dev/cierre-texturas.post.js`: recibe el array de tiras y reescribe `app/constants/CIERRE_TEXTURAS.js`. Fuera de dev responde 404 (`import.meta.dev`), igual que el panel del editor en `HomeCierre`.

## Datos (Supabase `qbokejuhfietvfmcekaw`)

La web solo lee, con la anon key. Lo que escribe es el PCM.

| Tabla | Columnas que usa la web | Notas |
|---|---|---|
| `obras` | `id, titulo, slug, descripcion, anio, ancho, alto, precio, formato, vendida, destacada, portada_categoria, destacada_orden, recorte, recorte_categoria, created_at, updated_at, categoria_id` | RLS `allow_read_for_all_obras`: anon ve solo `publicada` (SQL 02). `precio` numeric, null = "Consultar" |
| `obras_imagenes` | `url, preview_url, posicion, es_principal, aspect, obra_id` | `url` es la foto web (3000px JPEG desde 2026-12-09), `preview_url` 1200px para el panel y para el dev de la web |
| `categorias` | `id, nombre` | Bordados y Ropa intervenida; las viejas se borran en la tanda 2 |
| `inspiraciones` | `id, imagen_url, created_at` | |
| `inspiraciones_colores` | `color_id` (relación con `inspiraciones`) | |
| `colores` | `id, nombre, codigo_hex, posicion` | |
| `fotos_sueltas` | (no la usa la web) | Solo PCM |

Storage: bucket `obras-imagenes` (host en `image.domains`). Las columnas `vendida`, `destacada`, `portada_categoria`, `destacada_orden`, `recorte`, `recorte_categoria` y `obras_imagenes.aspect` se crearon por MCP y no tienen archivo en `docs/sql/`. Qué SQL hay y en qué orden: `docs/deploy.md`.

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `SUPABASE_URL` | `.env`, Vercel | `@nuxtjs/supabase` |
| `SUPABASE_KEY` | `.env`, Vercel | Anon key de `@nuxtjs/supabase` |
| `NUXT_PUBLIC_GA_ID` | Vercel, Production | GA4 `G-VYDKHHJCXY` (flujo "Andy Web"). Sin ella no se carga nada |
| `VERCEL` | la pone Vercel | Si existe, `@nuxt/image` usa el provider `vercel`; si no, `none` |
| `BLOB_READ_WRITE_TOKEN`, `VERCEL_OIDC_TOKEN` | `.env.local` (`vercel env pull`) | El código no las lee: el token de Blob sirve solo para subir videos |

Nuxt lee `.env` en dev; `.env.local` es la copia de `vercel env pull` y no la carga Nuxt.

## Assets externos

- Videos del hero en Vercel Blob (`constants/HERO_VIDEO.js`): `videos/hero/Andy-Loisch-Textil-Art-{Mobile,Desktop}-v3.mp4` (recomprimidos sin audio, CRF 22 y 23, SSIM ≥ 0.99; copias en `../andy-videos-originales/hero/`); el poster es `public/images/home/Hero-Poster-Andy-Loisch.webp` (el PNG de Blob pesaba 790 KB). Mobile hasta 767px.
- Originales en `../andy-videos-originales/hero/`: los recortados a 4 s (`Desktop`, `DesktopXL`, `Mobile`, `Tablet` en `.mp4`, con un `.png` de poster cada uno) y los originales sin recortar en `sin-recorte/`. `public/videos` está en `.gitignore`.
- Fotos de obras e inspiraciones en Supabase Storage, servidas con `<NuxtImg>` (en Vercel, optimizador de Vercel con AVIF y cache en el edge).
- Locales en `public/images/`: `home/` (bastidor, foto de Andy para la polaroid y el `Person` del schema, og:image), `backgrounds/` (tela de fondo desktop y mobile, `Textura-1` a `4`), `Andy-Loisch-Logo.svg`. `public/images/obras/Tejido-Andy-Loisch.webp` y `Textil-Andy-Loisch.webp` no se usan.
- Fuentes por `@nuxt/fonts` (Google): Fraunces, Figtree, Caveat, Bricolage Grotesque.

## Qué se migró

- Tailwind v4 CSS-first (`@tailwindcss/vite`, tokens en `app/assets/main.css`). Breakpoints de Lio: `iph` 402, `sm` 480, `md` 768, `lg` 1080, `xl` 1280, `xxl` 1440 y la variante `mac` (desde 1280 de ancho y hasta 900 de alto).
- El legacy (páginas `/obras`, `components/default/`, `components/obra/`, `layouts/`, `store/` de Pinia, `@nuxt/icon`, plugins `gsap.client` y `preload-data`, `useSupabaseCache`, `public/_robots.txt`, `tailwind.config.js`) se borró el 2026-11-13. `/obras` y `/obras/**` siguen como redirects 301.

## SEO y medición

- `@nuxtjs/seo`: `site.url` `https://www.andyloisch.com.ar`, identidad `Person` en `schemaOrg` del `nuxt.config`, sitemap con las fichas desde `server/api/__sitemap__/urls.js`, robots generado (no hay `public/robots.txt`), og-image apagado: la og:image de una ficha es su foto principal. `public/llms.txt` describe el sitio.
- Schemas en los componentes compartidos: `CatalogList` (`CollectionPage`, `ItemList`, migas) y `CatalogDetail` (`VisualArtwork`, `Offer` si hay precio y no está vendida, migas). La description de ficha sale de `descripcionDeFicha()`.
- Fotos de Supabase con `<NuxtImg>` y `sizes`: el provider sale de `process.env.VERCEL` (`vercel` en Vercel, `none` en local), así que en dev `useObras()` usa `preview_url` (1200px) para no bajar las fotos web de 3000px.
- GA4 en `plugins/analytics.client.js`, solo con `NUXT_PUBLIC_GA_ID`. Eventos con `track()` (`composables/useAnalytics.js`): `consultar_obra`, `click_instagram`, `view_obra`, `filtro_color` y `page_view` al navegar.

## Patrones

- GSAP lazy: `loadGsap()` dentro de `onMounted`, flag `disposed`, todo en `gsap.context()` (o `gsap.matchMedia()`) y `revert()` al desmontar. `refreshTriggers()` después de crear un pin.
- Lenis en `useSmoothScroll()`, colgado del ticker de GSAP. Lo llama cada página.
- Mobile (≤600px), patrón de nira-bokler: scrollea `#scroll-container` (en `app.vue`), no el documento, así la barra del navegador no se retrae. Ahí no hay Lenis, `loadGsap()` pone ese contenedor como `scroller` por default y lo que lea la posición usa `scrollBox()` (`useGsap.js`).
- `prefersReducedMotion()` y `hasFinePointer()` en `composables/useGsap.js`. Con reduced motion no hay pins y los hilos salen completos.
- Fondo `bg-tela` (utilidad en `main.css`): tela fija en desktop; con `hover: none`, un recorte mobile que se repite en vertical.
- Las fotos de obra se muestran sin recorte (salvo el carrusel con `recorte`): la caja usa `aspect-ratio` con la proporción de la foto principal, así el layout no salta al cargar.
- Tipografías: Fraunces (`font-serif`, títulos), Figtree (texto), Caveat (`font-mano`, epígrafes) y Bricolage Grotesque (`font-grotesk`, solo la cinta de texto).

## Pendiente

Ver `docs/plan-rediseno.md` y `docs/deploy.md`.
