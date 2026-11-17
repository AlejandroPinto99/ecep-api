-- Migración: esquema de vacunación por paciente.
--
-- Modelo:
--   esquemas_vacunacion 1 ──< N esquema_vacunacion_dosis >── 1 vacunas
--   esquema_vacunacion_dosis 1 ──< N vacunas_aplicadas >── 1 pacientes
--                                         └── (opcional) consultas
--
-- * El esquema (qué dosis se esperan y a qué edad) es un catálogo compartido.
-- * Por paciente solo se guardan las dosis que SÍ se aplicaron.
-- * Lo pendiente/atrasado NO se guarda: se calcula comparando el esquema con lo
--   aplicado y la edad del paciente (ver getPatientVaccines en la API). Así un
--   cambio en el esquema aplica a todos los pacientes sin migrar datos.
-- * Se admiten varios esquemas (p. ej. AAP y el nacional de El Salvador); cada
--   dosis pertenece a uno.

CREATE TABLE IF NOT EXISTS esquemas_vacunacion (
  id_esquema   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre       VARCHAR(100) NOT NULL,
  descripcion  VARCHAR(255) NULL,
  fuente       VARCHAR(255) NULL COMMENT 'Documento/URL de donde se tomó el esquema',
  activo       TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id_esquema),
  UNIQUE KEY uq_esquema_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS vacunas (
  id_vacuna  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre     VARCHAR(100) NOT NULL,
  siglas     VARCHAR(30)  NULL,
  previene   VARCHAR(255) NULL,
  activo     TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id_vacuna),
  UNIQUE KEY uq_vacuna_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS esquema_vacunacion_dosis (
  id_dosis           INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  id_esquema         INT UNSIGNED      NOT NULL,
  id_vacuna          INT UNSIGNED      NOT NULL,
  etiqueta           VARCHAR(50)       NOT NULL COMMENT '1ª dosis, Refuerzo, Dosis única...',
  -- Rango recomendado. "2–4 meses" = desde 2 hasta 4. Una sola edad: desde = hasta.
  -- hasta NULL = sin fin definido (p. ej. influenza a partir de los 6 meses).
  edad_desde_meses   SMALLINT UNSIGNED NOT NULL,
  edad_hasta_meses   SMALLINT UNSIGNED NULL,
  -- Edad después de la cual la dosis ya no se aplica (p. ej. rotavirus: 8 meses).
  edad_limite_meses  SMALLINT UNSIGNED NULL,
  -- 0 = decisión clínica compartida / condicional: nunca se marca como atrasada.
  es_rutina          TINYINT(1)        NOT NULL DEFAULT 1,
  nota               VARCHAR(500)      NULL,
  orden_pantalla     SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  activo             TINYINT(1)        NOT NULL DEFAULT 1,
  PRIMARY KEY (id_dosis),
  UNIQUE KEY uq_dosis_esquema_vacuna_etiqueta (id_esquema, id_vacuna, etiqueta),
  KEY ix_dosis_vacuna (id_vacuna),
  CONSTRAINT fk_dosis_esquema FOREIGN KEY (id_esquema)
    REFERENCES esquemas_vacunacion (id_esquema) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_dosis_vacuna FOREIGN KEY (id_vacuna)
    REFERENCES vacunas (id_vacuna) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT ck_dosis_rango CHECK (edad_hasta_meses IS NULL OR edad_hasta_meses >= edad_desde_meses)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS vacunas_aplicadas (
  id_aplicacion     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_paciente       INT UNSIGNED NOT NULL,
  id_dosis          INT UNSIGNED NOT NULL,
  fecha_aplicacion  DATE         NULL COMMENT 'NULL = aplicada, fecha desconocida (carnet incompleto)',
  lote              VARCHAR(50)  NULL,
  lugar             VARCHAR(150) NULL,
  id_consulta       INT UNSIGNED NULL COMMENT 'Consulta en la que se aplicó, si aplica',
  observacion       TEXT         NULL,
  fecha_registro    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_aplicacion),
  -- Una misma dosis no se registra dos veces para un paciente
  UNIQUE KEY uq_va_paciente_dosis (id_paciente, id_dosis),
  KEY ix_va_dosis (id_dosis),
  KEY ix_va_consulta (id_consulta),
  CONSTRAINT fk_va_paciente FOREIGN KEY (id_paciente)
    REFERENCES pacientes (id_paciente) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_va_dosis FOREIGN KEY (id_dosis)
    REFERENCES esquema_vacunacion_dosis (id_dosis) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_va_consulta FOREIGN KEY (id_consulta)
    REFERENCES consultas (id_consulta) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
