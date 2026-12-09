-- Publica las prendas en borrador armadas con fotos de la tanda cuadros-ANDY.
update public.obras set publicada = true
where publicada = false
  and id in (select obra_id from public.obras_imagenes where url like '%/drive/andy/ropa/%')
returning titulo, slug;
