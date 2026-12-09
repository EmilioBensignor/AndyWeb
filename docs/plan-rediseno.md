# Plan del rediseño · Andy Loisch

Estado al 2026-12-09. Cómo está hecha cada pieza: `../CLAUDE.md` (web) y `../../PcmAndy/CLAUDE.md` (panel). SEO, medición y velocidad: `docs/seo.md`. Checklist de producción: `docs/deploy.md`.

Todo vive en `~/Desktop/Motix/Clientes/Andy/`: `AndyWeb` (este repo), `PcmAndy` (el panel), `andy-videos-originales`, `andy-backup-obras` y `andy-backup-inspiraciones` (backups antes de borrar o recomprimir) y `fotos-nuevas` (originales de las tandas de fotos).

## Dónde quedamos

| Paso | Estado |
|---|---|
| 1 · Pulir la home | Hecho. Lio la aprobó en desktop y mobile el 2026-11-13 |
| 2 · Datos en Supabase | Hecho salvo la tanda 2 de `01-categorias-precio.sql`, que va con el deploy y **hay que corregir antes** (ver `docs/deploy.md`) |
| 3 · PCM | Terminado para el lanzamiento (2026-12-07): obras, inspiraciones, ordenar, completar, destacadas con encuadre, vendida. Falta su deploy |
| 4 · Resto del sitio | Hecho. Legacy borrado el 2026-11-13 |
| 5 · Contenido | **Sigue**: 44 obras publicadas al 2026-12-07. Falta cargar con Andy la tanda de ~100 fotos de cuadros de la fotógrafa (runbook en `PcmAndy/CLAUDE.md`) |
| 6 · SEO y medición | Hecho en código. Falta el `G-XXXX` y lo del día del deploy |
| 7 · Publicar | Sin empezar. Deploy conjunto web + PCM, después auditoría SEO |

Servers de dev: web `CI=1 pnpm nuxt dev --port 3456`, PCM `CI=1 pnpm nuxt dev --port 3457`. Para probar en el celu: `--host 0.0.0.0` y la IP local de la Mac.

## Pendientes

1. Cargar en el PCM la tanda de ~100 fotos de la fotógrafa, con Andy. Antes, confirmar que corrió `docs/sql/06-aspect-sueltas.sql`.
2. Lio prueba el CRUD del PCM con una obra de prueba en Ropa intervenida (pendiente en `PcmAndy/CLAUDE.md`).
3. Medidas de prendas: ancho y alto opcionales en Ropa intervenida, propuesta pendiente de revisar con Andy.
4. Corregir la tanda 2 del SQL 01 (hoy movería también las prendas a Bordados) y aplicarla el día del deploy.
5. Deploy conjunto de web + PCM con `NUXT_PUBLIC_GA_ID` cargado. Todo el paso a paso en `docs/deploy.md`.
6. Con la web publicada: Search Console (propiedad de dominio, sitemap), Rich Results Test y opengraph.to sobre una ficha, y después la auditoría SEO, performance y velocidad que pidió Lio (más píxel de Meta si lo quiere).

## Hecho

### 2026-12 (contenido y PCM)

- Fotos nuevas desde Drive: SQL 02 (borradores con `obras.publicada`, `fotos_sueltas`, RPC `agrupar_fotos` y `soltar_fotos`), 03 (borrar las 17 obras viejas reemplazadas, backup en `../andy-backup-obras/`), 04/05 y 07/08 (abrir y cerrar subida temporal sin login por tanda).
- `obras_imagenes.aspect` (SQL 06): la web usa la proporción real de la foto, ninguna se recorta.
- Fotos de obras a 3000px JPEG (SQL 09/10 abren y cierran la recompresión). Antes medían 690px; ya no hace falta pedirle originales más grandes a Andy.
- Destacadas con orden y encuadre (`destacada_orden`, `recorte`), portada por categoría (`portada_categoria`, `recorte_categoria`) y `vendida`, todo editable en el PCM.
- Precio en ARS para Ropa intervenida (`monedaDe()`), USD para Bordados.
- Cierre con collage de tiras de tela editable con `/?editar` (solo dev).
- Hero con video por dispositivo desde Vercel Blob (`-v2`, recortado a 4 s).

### 2026-11-13 (Lio probando en desktop y celu)

- Instagram de base: `@andyloischbordados` (sale de `INSTAGRAM_HANDLE` en `constants/ROUTE_NAMES.js`).
- Hero: bastidor de foto (`Bastidor-Andy-Loisch.webp`) en vez del de CSS, video que escala con el aro, textos que se desvanecen al abrir, el hero queda quieto cuando sube la sección siguiente. En mobile el hilo sale de atrás del video y rodea "Loisch" por la izquierda.
- Fondo de tela (`bg-tela`) en todo lo que era crema; en mobile un recorte 9:16.
- Mobile con `#scroll-container` (patrón nira-bokler): la barra del navegador no se retrae.
- Obras en mobile: grilla de 2 columnas, 10 obras, hilo en zigzag; el hilo atraviesa "Seguir explorando".
- Cierre y footer compactos en mobile; corazón del hilo más abajo y a la izquierda; collage por encima del hilo.
- Inspiraciones: carreteles en filas de 6 y 5 en mobile.
- Legacy borrado con ok de Lio: `pages/obras/`, `components/default/`, `components/obra/`, `layouts/`, `store/`, plugins `gsap.client` y `preload-data`, `useSupabaseCache`, `public/_robots.txt`, `public/Fondo.png`, breakpoints `2xl`/`3xl`, CSS sin uso, Pinia y `@nuxt/icon`. `pnpm build` limpio.
- SEO y performance: sitemap dinámico (`server/api/__sitemap__/urls.js`), robots generado, schemas (`Person` en `nuxt.config`, `CollectionPage` + `ItemList` + migas en `CatalogList`, `VisualArtwork` con `Offer` si hay precio en `CatalogDetail`), 404 real, 301 de `/obras`, `swr: 600`, `<NuxtImg>` con el provider de Vercel (en local `none`), `llms.txt`, og-image apagado (se usa la foto). og:image de la home: `Andy-Loisch-OG.jpg` (1200×630). Se borraron 14 imágenes viejas de `public/images` sin uso. GA4 listo en `plugins/analytics.client.js`: carga diferida, solo si hay `NUXT_PUBLIC_GA_ID`, eventos `consultar_obra`, `click_instagram`, `view_obra`, `filtro_color` y `page_view` al navegar.

### 2026-11-09 a 11-12

- Home: header y footer estilo nira-bokler, contenedor único `max-w-sitio` + `gutter`, hilo sin puntas con rulos y vueltas en U, hilo del carrusel que arranca en 0 al 45% de la pantalla, carrusel con CTA "Seguir explorando" a `/bordados`, cierre en dos columnas con CTA a Instagram, cursor custom (carretel de hilo), sin rótulos chicos.
- 2026-11-10: v1 a v3 borradas, `/v4` pasó a `/`. `/bordados` y `/ropa-intervenida` con listado y fichas, 404 real, redirect 301 a la categoría correcta, redirects de `/obras`.
- 2026-11-12: `/inspiraciones` reescrita (masonry, filtro por color, SSR).
- PCM migrado a Nuxt 4 SPA + Nuxt UI v4 + PWA.
- Supabase: tanda 1 del SQL 01 (categorías nuevas, `precio`, `formato`, medidas opcionales), índices en FKs, las 126 inspiraciones recomprimidas a webp real (325 MB → 40 MB).

## Decisiones de Lio

- **Arquitectura: se va "Obras".** Web y PCM tienen tres secciones: Bordados, Ropa intervenida, Inspiraciones.
- Precio opcional, visible en la ficha: USD en Bordados, ARS en Ropa intervenida; sin precio dice "Consultar".
- Medidas de una prenda: ancho y alto opcionales en Ropa intervenida (la web usa la proporción de la foto). Propuesta mía, Lio la revisa con Andy.
- Pequeño, grande y objeto pueden volver como subfiltros de `/bordados`: el formato viejo quedó guardado en `obras.formato` y el subfiltro ya aparece si hay más de uno.
- Contacto: solo Instagram (`@andyloischbordados`, desde el 2026-11-13). El CTA de cierre y el de cada ficha van ahí.
- Dominio canónico: `www.andyloisch.com.ar` (decidido por mí, Lio no tenía preferencia).
- GA4: Lio crea la propiedad y pasa el `G-XXXX` (va en `NUXT_PUBLIC_GA_ID`).
- Signup apagado en Supabase Auth; el PCM no tiene registro.
- Favicon e íconos del PCM: los de Motix (`~/Desktop/Motix/Redes/plan-redes/public`). El logo de Andy se queda en login y header.
- Ropa intervenida se ordena de la 1 a la 17 (al revés de `created_at`).
- Una obra vendida sale de listados y carrusel, pero su ficha sigue viva y dice "Vendida".

## Abierto

- ID de GA4 (Lio).
- Medidas de prendas (Lio con Andy).
