-- Tanda 1 · aditiva, no rompe producción (el sitio publicado sigue filtrando por las categorías viejas)

insert into public.categorias (nombre) values ('Bordados'), ('Ropa intervenida');

alter table public.obras add column precio numeric(12,2) check (precio >= 0);
comment on column public.obras.precio is 'USD. Null = la web muestra "Consultar".';

-- Prendas: ancho y alto opcionales, la web usa la proporción de la foto si faltan
alter table public.obras alter column ancho drop not null;
alter table public.obras alter column alto drop not null;

-- Guarda el formato viejo antes de que se pierda, por si vuelve como subfiltro de /obras
alter table public.obras add column formato text check (formato in ('pequeno', 'grande', 'objeto'));
update public.obras o set formato = case c.nombre
  when 'Pequeño formato' then 'pequeno'
  when 'Gran formato' then 'grande'
  when 'Objeto' then 'objeto'
end
from public.categorias c
where c.id = o.categoria_id;


-- Tanda 2 · destructiva, va junto con el deploy de la web nueva. Lio revisó las 25: todas son bordado.

begin;

update public.obras
set categoria_id = (select id from public.categorias where nombre = 'Bordados');

delete from public.categorias
where nombre in ('Pequeño formato', 'Gran formato', 'Objeto');

commit;
