-- Abre por un rato listar y pisar archivos de obras-imagenes sin login, para recomprimir las fotos a 3000px.
create policy "Recompresión temporal select" on storage.objects for select to anon using (bucket_id = 'obras-imagenes');
create policy "Recompresión temporal insert" on storage.objects for insert to anon with check (bucket_id = 'obras-imagenes');
create policy "Recompresión temporal update" on storage.objects for update to anon using (bucket_id = 'obras-imagenes') with check (bucket_id = 'obras-imagenes');
