-- Las sueltas guardan la proporción de la foto (ancho/alto en px, respetando la rotación EXIF)
-- y agrupar/soltar la pasan a obras_imagenes.aspect, así la web no recorta fotos nuevas.
alter table public.fotos_sueltas add column if not exists aspect numeric;

create or replace function public.agrupar_fotos(p_fotos uuid[], p_obra uuid default null, p_titulo text default null, p_slug text default null, p_categoria uuid default null)
returns uuid
language plpgsql
set search_path to 'public'
as $function$
declare
  v_obra uuid := p_obra;
  v_base int;
begin
  if v_obra is null then
    insert into obras (titulo, slug, descripcion, anio, categoria_id, publicada)
    values (p_titulo, p_slug, '', extract(year from now())::smallint, p_categoria, false)
    returning id into v_obra;
  end if;

  select coalesce(max(posicion) + 1, 0) into v_base from obras_imagenes where obra_id = v_obra;

  insert into obras_imagenes (obra_id, url, preview_url, posicion, es_principal, aspect)
  select v_obra, f.url, f.preview_url, v_base + t.ord - 1, v_base = 0 and t.ord = 1, f.aspect
  from unnest(p_fotos) with ordinality as t(id, ord)
  join fotos_sueltas f on f.id = t.id;

  delete from fotos_sueltas where id = any(p_fotos);
  return v_obra;
end;
$function$;

create or replace function public.soltar_fotos(p_imagenes uuid[])
returns void
language plpgsql
set search_path to 'public'
as $function$
declare
  v_obras uuid[];
begin
  select array_agg(distinct obra_id) into v_obras from obras_imagenes where id = any(p_imagenes);

  insert into fotos_sueltas (categoria_id, url, preview_url, archivo, aspect)
  select o.categoria_id, i.url, coalesce(i.preview_url, i.url), split_part(i.url, '/', -1), i.aspect
  from obras_imagenes i join obras o on o.id = i.obra_id
  where i.id = any(p_imagenes);

  delete from obras_imagenes where id = any(p_imagenes);
  delete from obras o where o.id = any(v_obras) and not exists (select 1 from obras_imagenes i where i.obra_id = o.id);

  update obras_imagenes i set posicion = r.n - 1, es_principal = r.n = 1
  from (select id, row_number() over (partition by obra_id order by es_principal desc, posicion) n from obras_imagenes where obra_id = any(v_obras)) r
  where r.id = i.id;
end;
$function$;
