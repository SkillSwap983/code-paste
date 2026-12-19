-- Categorias do protótipo (Figma).
insert into public.categories (id, slug, name, icon) values
  (1, 'tecnologia', 'Tecnologia', 'monitor'),
  (2, 'design',     'Design',     'palette'),
  (3, 'idiomas',    'Idiomas',    'languages'),
  (4, 'negocios',   'Negócios',   'briefcase'),
  (5, 'musica',     'Música',     'music'),
  (6, 'foto-video', 'Foto/Vídeo', 'camera'),
  (7, 'saude',      'Saúde',      'heart-pulse'),
  (8, 'escrita',    'Escrita',    'pen-line')
on conflict (id) do nothing;
