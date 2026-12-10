# Deploy a producción · Andy Loisch

Checklist para publicar la web nueva, sacada del código al 2026-12-09. Va junto con el deploy del PCM (`../PcmAndy`) y la tanda 2 del SQL, el mismo día. Lo que no se pudo confirmar desde el repo está marcado con **Asumo:**.

## 1 · Antes del día

- [ ] Tanda de fotos de la fotógrafa cargada y completada en el PCM (`/ordenar`, `/completar`, `/destacadas`).
- [ ] `pnpm build` limpio en local.
- [ ] Lockfile: conviven `pnpm-lock.yaml` y `package-lock.json`, y `package.json` tiene un script `start` viejo (`git pull && npm i`) y un bloque `overrides` de npm. Asumo: Vercel elige pnpm por el lockfile, pero conviene borrar `package-lock.json` (con ok de Lio) para que no haya dudas.
- [x] Tanda 2 del SQL aplicada con la versión corregida (2026-12-09).

## 2 · Variables de entorno en Vercel (proyecto `andy-web`, Production)

| Variable | Estado |
|---|---|
| `SUPABASE_URL` | Está en Vercel (aparece en `.env.local`, que viene de `vercel env pull`) |
| `SUPABASE_KEY` | Asumo: está, pero **no** aparece en `.env.local`. Confirmar en el dashboard que existe en Production; sin ella `@nuxtjs/supabase` no consulta nada y el sitio sale vacío o en 500 |
| `NUXT_PUBLIC_GA_ID` | Falta. El `G-XXXX` lo pasa Lio |
| `BLOB_READ_WRITE_TOKEN` | Ya está; el código no la usa (solo sirve para subir videos) |

`VERCEL` la pone la plataforma: con ella `@nuxt/image` usa el optimizador de Vercel sobre `qbokejuhfietvfmcekaw.supabase.co`.

## 3 · Supabase (`qbokejuhfietvfmcekaw`)

Los SQL de `docs/sql/` se corren a mano en el editor de Supabase, en este orden:

| Archivo | Qué hace | Estado |
|---|---|---|
| `01-categorias-precio.sql`, tanda 1 | Categorías Bordados y Ropa intervenida, `obras.precio`, medidas opcionales, `obras.formato` | Aplicado (2026-11) |
| `01-categorias-precio.sql`, tanda 2 | Pasa obras a Bordados y borra Pequeño formato, Gran formato y Objeto | Aplicado con la versión corregida de abajo (2026-12-09) |
| `02-fotos-sueltas.sql` | `obras.publicada` + policy, `preview_url`, `fotos_sueltas`, RPCs, policy temporal de subida | Aplicado (el PCM lo usa) |
| `03-borrar-obras-viejas.sql` | Borra las 17 obras viejas y cierra la subida del 02 | Aplicado (44 obras publicadas al 2026-12-07) |
| `04` / `05` | Abre y cierra la subida `drive/extra/` | Aplicados en par |
| `06-aspect-sueltas.sql` | `fotos_sueltas.aspect` y RPCs que lo pasan a `obras_imagenes` | Asumo: aplicado. Es requisito de la próxima tanda de fotos |
| `07` / `08` | Abre y cierra la subida `drive/andy/` | Aplicados en par |
| `09` / `10` | Abre y cierra la recompresión de fotos a 3000px | Asumo: aplicados en par (las fotos web son de 3000px desde 2026-12-09) |

Las columnas `vendida`, `destacada`, `portada_categoria`, `destacada_orden`, `recorte`, `recorte_categoria`, `revisada` y `obras_imagenes.aspect` se crearon por MCP y no tienen archivo acá.

**Tanda 2 corregida.** La del archivo hace `update public.obras set categoria_id = Bordados` sin `where`: hoy hay prendas en Ropa intervenida y quedarían en Bordados. Además `fotos_sueltas.categoria_id` es FK `not null`, así que si queda alguna suelta en una categoría vieja el `delete` falla. Versión propuesta (mostrarla a Lio y esperar ok):

```sql
begin;

update public.obras
set categoria_id = (select id from public.categorias where nombre = 'Bordados')
where categoria_id in (select id from public.categorias where nombre in ('Pequeño formato', 'Gran formato', 'Objeto'));

update public.fotos_sueltas
set categoria_id = (select id from public.categorias where nombre = 'Bordados')
where categoria_id in (select id from public.categorias where nombre in ('Pequeño formato', 'Gran formato', 'Objeto'));

delete from public.categorias
where nombre in ('Pequeño formato', 'Gran formato', 'Objeto');

commit;
```

La web no depende de esta tanda para andar (`slugDeCategoria()` manda cualquier categoría vieja a `/bordados`), pero el PCM sí: muestra las categorías de la tabla.

Chequeos de solo lectura antes de publicar:

- [ ] Ninguna policy temporal abierta: `select policyname from pg_policies where schemaname = 'storage' and (policyname like 'Importación%' or policyname like 'Recompresión%');` tiene que dar vacío.
- [ ] Ninguna obra publicada sin foto principal ni `aspect`.
- [ ] Destacadas (máximo 10) y una `portada_categoria` por categoría elegidas en `/destacadas` del PCM.

## 4 · Redirects, sitemap y robots

- [ ] `routeRules` en `nuxt.config.ts`: `/obras` → `/bordados` y `/obras/**` → `/bordados/**`, los dos 301. Probar después del deploy con `curl -I https://www.andyloisch.com.ar/obras`.
- [ ] Asumo: los slugs de las 17 obras borradas por el SQL 03 ya no existen, así que su `/obras/<slug>` viejo va a dar 301 a un 404. Es aceptable; revisarlo en Search Console a las dos semanas.
- [ ] `/sitemap.xml`: home, listados, inspiraciones y una URL por obra publicada (vendidas incluidas) con sus fotos. Sale de `server/api/__sitemap__/urls.js`.
- [ ] `/robots.txt`: lo genera `@nuxtjs/robots` con `site.url`. No hay `public/robots.txt` ni `_robots.txt`.
- [ ] `public/llms.txt` publicado.
- [ ] Una ficha de prueba: `<title>`, description, og:image (la foto principal), JSON-LD `VisualArtwork`. Una URL inventada (`/bordados/no-existe`) tiene que dar 404.

## 5 · Dominio

- [ ] Canónico `https://www.andyloisch.com.ar` (`site.url`). Según `docs/seo.md`, Vercel ya manda el dominio sin `www` a `www` con 301. Asumo: el dominio sigue asignado al proyecto `andy-web`; si el sitio viejo vive en otro proyecto, mover el dominio.
- [ ] `http://andyloisch.com.ar` llega a `https://www...` en un solo salto o dos como mucho.

## 6 · GA4 y medición

- [x] `NUXT_PUBLIC_GA_ID` cargado y redeploy (es `runtimeConfig.public`, se puede pisar en runtime, pero conviene redeployar).
- [x] **Hecho el 2026-12-10:** en GA4 (propiedad "Andy Web", cuenta peripeteiadigital), Admin › Eventos, marcar con la estrella `consultar_obra` y `click_instagram`. Ya llegan en Tiempo real, pero la lista de Admin los muestra recién horas después de recibirlos (hasta 24 h); hasta entonces no hay estrella.
- [x] Asumo: la "medición mejorada" de GA4 viene con "cambios de página según el historial del navegador" prendido. El plugin ya manda `page_view` manual en cada navegación, así que hay que apagar esa opción o se cuentan doble.
- [x] Probar en Tiempo real: entrar a una ficha (`view_obra`) y tocar el CTA (`consultar_obra` + `click_instagram`).
- [ ] Vercel Web Analytics como respaldo (toggle en el dashboard), si Lio lo quiere.

## 7 · Commit

Hoy hay 74 cambios sin commitear desde `1cd9428`. El commit del deploy tiene que llevar todo, incluidos los archivos nuevos que git todavía no sigue:

- `CLAUDE.md`, `docs/` (con `sql/`), `app/router.options.js`, `server/api/` (sitemap y el endpoint de dev, que en producción responde 404).
- `app/components/{catalog,layout,thread}/`, `home/Cierre.vue`, `home/HeroVideo.vue`, los composables, constants y plugins nuevos, las páginas `bordados/` y `ropa-intervenida/`.
- `public/llms.txt` y las imágenes nuevas de `public/images/`.
- Los borrados del legacy (`components/default/`, `pages/obras/`, `store/`, `layouts/`, `tailwind.config.js`, imágenes viejas).

Revisar con `git status` que no entre ningún `.env*` (están en `.gitignore`). Commit en español, sin mención a Claude. Git de escritura solo con ok de Lio.

## 8 · Después de publicar

- [x] Search Console: propiedad de dominio (DNS) y `sitemap.xml` enviado el 2026-12-10; la home ya estaba indexada y se pidió reindexar.
- [x] Rich Results Test (migas válidas, sin errores) y opengraph sobre una ficha. La og:image de ficha es vertical a propósito: es la foto de la obra.
- [ ] PCM publicado y probado desde el celu de Andy.
- [x] Auditoría SEO, performance y velocidad.
- [ ] A las dos semanas: cobertura en Search Console y primeros números de `consultar_obra`.
