-- Seed: tipos de examen de laboratorio que se pueden registrar en una consulta.
-- Para agregar uno nuevo basta con insertarlo aquí; para ocultarlo, activo = 0.

INSERT INTO parametros_examen_laboratorio (titulo, orden_pantalla, activo) VALUES
  ('Examen de heces', 1, 1),
  ('Hemograma', 2, 1),
  ('Examen general de orina', 3, 1)
ON DUPLICATE KEY UPDATE
  orden_pantalla = VALUES(orden_pantalla),
  activo = VALUES(activo);
