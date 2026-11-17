-- Migración: exámenes de laboratorio de una consulta.
--
-- Modelo:
--   consultas 1 ──< N examenes_laboratorio_consulta >── 1 parametros_examen_laboratorio
--
-- * parametros_examen_laboratorio: catálogo de tipos de examen (Hemograma, Examen
--   general de orina, ...). Se agregan/ordenan/desactivan sin tocar el esquema.
-- * examenes_laboratorio_consulta: los exámenes registrados en una consulta con su
--   observación. Un mismo tipo puede repetirse en una consulta (p. ej. dos hemogramas),
--   por eso no hay UNIQUE (id_consulta, id_examen_laboratorio).
--
-- Antes esto se capturaba como la revisión física "Análisis de laboratorio"; esa
-- revisión se elimina junto con cualquier registro de consulta que la haya usado.

CREATE TABLE IF NOT EXISTS parametros_examen_laboratorio (
  id              INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  titulo          VARCHAR(100)      NOT NULL,
  orden_pantalla  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  activo          TINYINT(1)        NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_examen_laboratorio_titulo (titulo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS examenes_laboratorio_consulta (
  id_examen_consulta     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_consulta            INT UNSIGNED NOT NULL,
  id_examen_laboratorio  INT UNSIGNED NOT NULL,
  observacion            TEXT         NULL,
  PRIMARY KEY (id_examen_consulta),
  KEY ix_elc_consulta (id_consulta),
  KEY ix_elc_examen (id_examen_laboratorio),
  CONSTRAINT fk_elc_consulta FOREIGN KEY (id_consulta)
    REFERENCES consultas (id_consulta) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_elc_examen FOREIGN KEY (id_examen_laboratorio)
    REFERENCES parametros_examen_laboratorio (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DELETE rc FROM revisiones_consulta rc
  JOIN parametros_revision_fisica p ON p.id = rc.id_revision_fisica
  WHERE p.titulo = 'Análisis de laboratorio';
DELETE FROM parametros_revision_fisica WHERE titulo = 'Análisis de laboratorio';
