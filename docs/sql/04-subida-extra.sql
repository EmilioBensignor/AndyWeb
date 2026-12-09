-- Abre por un rato la subida sin login a obras-imagenes/drive/extra/ para cargar la tanda extra de fotos.
create policy "Importación extra temporal" on storage.objects
for insert to anon
with check (bucket_id = 'obras-imagenes' and name like 'drive/extra/%');
