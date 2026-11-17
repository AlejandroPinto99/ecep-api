-- Migración: consultas de pacientes.
--
-- Modelo:
--   pacientes 1 ──< N consultas 1 ──< N revisiones_consulta >── 1 parametros_revision_fisica
--
-- * consultas: una fila por consulta. Guarda las 3 secciones (datos de la consulta,
--   signos vitales del examen físico y resultados). El examen físico es 1:1 con la
--   consulta, así que sus medidas van en la misma tabla (no hace falta otra tabla/join).
--   Las medidas que no se tomen quedan en NULL (la API convierte "" a NULL).
-- * parametros_revision_fisica: catálogo de aspectos que se pueden inspeccionar
--   (Cabeza, Ojos, Oídos, ...). Se edita/ordena/desactiva sin tocar el esquema.
-- * revisiones_consulta: solo las revisiones que SÍ se hicieron en una consulta,
--   una fila por (consulta, aspecto) con su observación. Así no hay 20 columnas en NULL.

CREATE TABLE IF NOT EXISTS consultas (
  id_consulta                 INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  id_paciente                 INT UNSIGNED      NOT NULL,

  -- 1. Datos de la consulta
  fecha_consulta              DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  motivo_consulta             TEXT              NOT NULL,
  signos_sintomas             TEXT              NULL,

  -- 2. Examen físico (signos vitales / antropometría). NULL = no se tomó.
  peso_lb                     DECIMAL(5,2)      NULL,
  talla_cm                    DECIMAL(5,1)      NULL,
  circunferencia_cefalica_cm  DECIMAL(4,1)      NULL,
  temperatura_c               DECIMAL(4,1)      NULL,
  frecuencia_cardiaca         SMALLINT UNSIGNED NULL COMMENT 'latidos/minuto',
  edad_meses                  SMALLINT UNSIGNED NULL COMMENT 'Edad del paciente al momento de la consulta',

  -- 3. Resultados
  diagnostico                 TEXT              NULL,
  tratamiento                 TEXT              NULL,

  fecha_creacion              DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion         DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id_consulta),
  KEY ix_consulta_paciente_fecha (id_paciente, fecha_consulta),
  CONSTRAINT fk_consulta_paciente FOREIGN KEY (id_paciente)
    REFERENCES pacientes (id_paciente) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT ck_consulta_peso        CHECK (peso_lb IS NULL OR peso_lb > 0),
  CONSTRAINT ck_consulta_talla       CHECK (talla_cm IS NULL OR talla_cm > 0),
  CONSTRAINT ck_consulta_cc          CHECK (circunferencia_cefalica_cm IS NULL OR circunferencia_cefalica_cm > 0),
  CONSTRAINT ck_consulta_temperatura CHECK (temperatura_c IS NULL OR temperatura_c BETWEEN 25 AND 45)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS parametros_revision_fisica (
  id              INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  titulo          VARCHAR(100)      NOT NULL,
  orden_pantalla  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  activo          TINYINT(1)        NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_revision_fisica_titulo (titulo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS revisiones_consulta (
  id_revision_consulta  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_consulta           INT UNSIGNED NOT NULL,
  id_revision_fisica    INT UNSIGNED NOT NULL,
  observacion           TEXT         NOT NULL,
  PRIMARY KEY (id_revision_consulta),
  -- Un mismo aspecto no se repite dentro de una consulta
  UNIQUE KEY uq_rc_consulta_revision (id_consulta, id_revision_fisica),
  KEY ix_rc_revision (id_revision_fisica),
  CONSTRAINT fk_rc_consulta FOREIGN KEY (id_consulta)
    REFERENCES consultas (id_consulta) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_rc_revision FOREIGN KEY (id_revision_fisica)
    REFERENCES parametros_revision_fisica (id) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
