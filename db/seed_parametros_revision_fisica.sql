-- Seed: aspectos inspeccionables en el examen físico de una consulta.
-- Para agregar uno nuevo basta con insertarlo aquí; para ocultarlo, activo = 0
-- (no se borra para no romper consultas viejas que lo referencian).

INSERT INTO parametros_revision_fisica (titulo, orden_pantalla, activo) VALUES
  ('Cabeza', 1, 1),
  ('Ojos', 2, 1),
  ('Oídos', 3, 1),
  ('Nariz', 4, 1),
  ('Boca', 5, 1),
  ('Dientes', 6, 1),
  ('Garganta', 7, 1),
  ('Cuello', 8, 1),
  ('Tórax', 9, 1),
  ('Piel', 10, 1),
  ('Corazón', 11, 1),
  ('Reflejos', 12, 1),
  ('Pulmones', 13, 1),
  ('Extremidades', 14, 1),
  ('Abdomen', 15, 1),
  ('Adenopatía', 16, 1),
  ('Genitales', 17, 1),
  ('Nutrición', 18, 1),
  ('Desarrollo', 19, 1)
  -- 'Análisis de laboratorio' se eliminó: ahora son exámenes de laboratorio
  -- (ver examenes_laboratorio.sql)
ON DUPLICATE KEY UPDATE
  orden_pantalla = VALUES(orden_pantalla),
  activo = VALUES(activo);
