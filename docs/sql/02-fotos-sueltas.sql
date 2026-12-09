-- Fotos nuevas (Drive) sin obra asignada + obras en borrador. Aditiva: no cambia nada de lo publicado.

-- Borradores: las obras armadas desde las fotos nuevas no salen en la web hasta publicarlas
alter table public.obras add column publicada boolean not null default true;

alter policy allow_read_for_all_obras on public.obras
  using (publicada or (select auth.role()) = 'authenticated');

-- Vista liviana para el panel; la web sigue usando url (el original sin tocar)
alter table public.obras_imagenes add column preview_url text;

-- Fotos subidas sin obra asignada, para agruparlas en el panel
create table public.fotos_sueltas (
  id uuid primary key default gen_random_uuid(),
  categoria_id uuid not null references public.categorias(id),
  url text not null,
  preview_url text not null,
  archivo text not null,
  created_at timestamptz not null default now()
);

alter table public.fotos_sueltas enable row level security;
create policy fotos_sueltas_authenticated on public.fotos_sueltas
  for all to authenticated using (true) with check (true);
grant select, insert, update, delete on public.fotos_sueltas to authenticated;
grant select, insert, update, delete on public.fotos_sueltas to service_role;

-- Pasa fotos sueltas a una obra (nueva en borrador o existente) en una sola transacción
create or replace function public.agrupar_fotos(p_fotos uuid[], p_obra uuid default null, p_titulo text default null, p_slug text default null, p_categoria uuid default null)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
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

  insert into obras_imagenes (obra_id, url, preview_url, posicion, es_principal)
  select v_obra, f.url, f.preview_url, v_base + t.ord - 1, v_base = 0 and t.ord = 1
  from unnest(p_fotos) with ordinality as t(id, ord)
  join fotos_sueltas f on f.id = t.id;

  delete from fotos_sueltas where id = any(p_fotos);
  return v_obra;
end;
$$;

-- Devuelve fotos de una obra a sueltas; si la obra queda vacía, se borra
create or replace function public.soltar_fotos(p_imagenes uuid[])
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_obras uuid[];
begin
  select array_agg(distinct obra_id) into v_obras from obras_imagenes where id = any(p_imagenes);

  insert into fotos_sueltas (categoria_id, url, preview_url, archivo)
  select o.categoria_id, i.url, coalesce(i.preview_url, i.url), split_part(i.url, '/', -1)
  from obras_imagenes i join obras o on o.id = i.obra_id
  where i.id = any(p_imagenes);

  delete from obras_imagenes where id = any(p_imagenes);
  delete from obras o where o.id = any(v_obras) and not exists (select 1 from obras_imagenes i where i.obra_id = o.id);

  update obras_imagenes i set posicion = r.n - 1, es_principal = r.n = 1
  from (select id, row_number() over (partition by obra_id order by es_principal desc, posicion) n from obras_imagenes where obra_id = any(v_obras)) r
  where r.id = i.id;
end;
$$;

revoke execute on function public.agrupar_fotos, public.soltar_fotos from public, anon;
grant execute on function public.agrupar_fotos, public.soltar_fotos to authenticated;

-- Temporal, solo para la importación desde Drive: permite subir a obras-imagenes/drive/ sin login.
-- Borrarla apenas termine la carga (ver abajo).
create policy "Importación Drive temporal" on storage.objects
  for insert to anon
  with check (bucket_id = 'obras-imagenes' and name like 'drive/%');

-- Cuando avise que terminó la carga:
-- drop policy "Importación Drive temporal" on storage.objects;
