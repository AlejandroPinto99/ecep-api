-- Migración: tablas de referencia para las curvas de crecimiento OMS/OPS.
--
-- Guarda los parámetros LMS de los Patrones de Crecimiento Infantil de la OMS
-- (0 a 5 años). Con ellos la API calcula:
--   * las curvas de referencia (−3, −2, 0, +2, +3 DE):  X = M · (1 + L·S·z)^(1/L)
--   * el puntaje z del paciente:                          z = ((X/M)^L − 1) / (L·S)
-- No hay datos de pacientes aquí: los puntos salen de cada consulta.
-- Los datos se cargan con seed_oms_patrones_crecimiento.sql.

CREATE TABLE IF NOT EXISTS oms_patrones_crecimiento (
  indicador  ENUM('peso_edad', 'talla_edad', 'peso_longitud', 'peso_talla', 'perimetro_cefalico_edad') NOT NULL,
  sexo       ENUM('M', 'F') NOT NULL,
  x          DECIMAL(6,1)  NOT NULL COMMENT 'Edad en días (peso_edad, talla_edad, perimetro_cefalico_edad) o longitud/talla en cm',
  l          DECIMAL(8,5)  NOT NULL,
  m          DECIMAL(8,4)  NOT NULL,
  s          DECIMAL(8,5)  NOT NULL,
  medicion   ENUM('L', 'H') NULL COMMENT 'L = longitud (acostado), H = talla (de pie)',
  PRIMARY KEY (indicador, sexo, x)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Bases creadas antes de agregar el perímetro cefálico: ampliar el ENUM.
-- (Es idempotente: se puede correr aunque la tabla ya tenga el valor nuevo.)
ALTER TABLE oms_patrones_crecimiento
  MODIFY indicador ENUM('peso_edad', 'talla_edad', 'peso_longitud', 'peso_talla', 'perimetro_cefalico_edad') NOT NULL;
