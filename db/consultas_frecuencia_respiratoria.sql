-- Migración: frecuencia respiratoria en el examen físico de la consulta.
-- Ejecutar una sola vez después de consultas.sql.
--
-- Entero no negativo (respiraciones/minuto). NULL = no se tomó.

ALTER TABLE consultas
  ADD COLUMN frecuencia_respiratoria SMALLINT UNSIGNED NULL
    COMMENT 'respiraciones/minuto'
  AFTER frecuencia_cardiaca;
