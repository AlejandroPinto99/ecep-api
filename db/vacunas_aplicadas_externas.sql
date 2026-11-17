-- Migración: distinguir vacunas aplicadas en la clínica de las aplicadas en otro lugar.
-- Ejecutar una sola vez después de vacunacion.sql.
--
-- aplicada_externamente = 1: la dosis se puso en otro lugar (otra unidad de salud,
-- carnet, etc.). En ese caso solo se registra una observación opcional: fecha,
-- lote y lugar quedan en NULL.

ALTER TABLE vacunas_aplicadas
  ADD COLUMN aplicada_externamente TINYINT(1) NOT NULL DEFAULT 0
    COMMENT '1 = aplicada en otro lugar; solo lleva observación'
  AFTER id_dosis;
