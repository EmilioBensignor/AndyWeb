-- Abre por un rato la subida sin login a obras-imagenes/drive/andy/ para la tanda cuadros-ANDY de la fotógrafa.
create policy "Importación andy temporal" on storage.objects
for insert to anon
with check (bucket_id = 'obras-imagenes' and name like 'drive/andy/%');
