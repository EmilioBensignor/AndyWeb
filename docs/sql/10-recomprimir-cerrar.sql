-- Recompresión terminada: se cierra todo lo que abrió el 09.
drop policy "Recompresión temporal select" on storage.objects;
drop policy "Recompresión temporal insert" on storage.objects;
drop policy "Recompresión temporal update" on storage.objects;
