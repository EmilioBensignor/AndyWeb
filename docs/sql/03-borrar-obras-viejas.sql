-- Borra las 17 obras viejas reemplazadas por las fotos nuevas. Backup completo (datos + fotos) en ../andy-backup-obras/.
-- Sus fotos ya se sacaron de obras_imagenes y las obras están en borrador (no se ven en la web).

delete from public.obras
where not publicada
  and titulo in ('Adolecer', 'Alegría', 'Blonda Mery', 'Cósmico', 'Eterno', 'Hijo Rebelde', 'La bordadora',
    'Los caminos de la vida', 'Los cuatro pilares', 'Maternidad', 'Meme', 'Profundidades del alma',
    'Rosa rococo rosado', 'Serie carpetitas de la Tere', 'Shorashim', 'Sinfonía de rojos', 'Sutil e intenso')
  and not exists (select 1 from public.obras_imagenes i where i.obra_id = obras.id);

-- La importación desde Drive terminó: se cierra la subida sin login.
drop policy "Importación Drive temporal" on storage.objects;
