-- Seed: municipios de El Salvador (estructura post-reforma territorial, vigente desde el 1 de mayo de 2024:
-- 262 municipios históricos consolidados en 44 municipios nuevos).
--
-- ADVERTENCIA: generado a partir de fuentes públicas/memoria del modelo (no transcrito de un decreto oficial).
-- Los totales (14 departamentos, 44 municipios, 262 distritos) cuadran con las cifras oficiales de la reforma,
-- pero se recomienda verificar nombres y agrupaciones contra una fuente oficial (Diario Oficial / TSE) antes
-- de depender de esto en producción.
--
-- Requiere que la tabla `departamentos` ya esté poblada (ver seed_departamentos.sql).

INSERT INTO municipios (id_municipio, id_departamento, nombre) VALUES
  -- Ahuachapán (1)
  (1,  1, 'Ahuachapán Norte'),
  (2,  1, 'Ahuachapán Centro'),
  (3,  1, 'Ahuachapán Sur'),
  -- Cabañas (2)
  (4,  2, 'Cabañas Este'),
  (5,  2, 'Cabañas Oeste'),
  -- Chalatenango (3)
  (6,  3, 'Chalatenango Norte'),
  (7,  3, 'Chalatenango Centro'),
  (8,  3, 'Chalatenango Sur'),
  -- Cuscatlán (4)
  (9,  4, 'Cuscatlán Norte'),
  (10, 4, 'Cuscatlán Sur'),
  -- La Libertad (5)
  (11, 5, 'La Libertad Norte'),
  (12, 5, 'La Libertad Centro'),
  (13, 5, 'La Libertad Oeste'),
  (14, 5, 'La Libertad Este'),
  (15, 5, 'La Libertad Costa'),
  (16, 5, 'La Libertad Sur'),
  -- La Paz (6)
  (17, 6, 'La Paz Oeste'),
  (18, 6, 'La Paz Centro'),
  (19, 6, 'La Paz Este'),
  -- La Unión (7)
  (20, 7, 'La Unión Norte'),
  (21, 7, 'La Unión Sur'),
  -- Morazán (8)
  (22, 8, 'Morazán Norte'),
  (23, 8, 'Morazán Sur'),
  -- San Miguel (9)
  (24, 9, 'San Miguel Norte'),
  (25, 9, 'San Miguel Centro'),
  (26, 9, 'San Miguel Oeste'),
  -- San Salvador (10)
  (27, 10, 'San Salvador Norte'),
  (28, 10, 'San Salvador Oeste'),
  (29, 10, 'San Salvador Este'),
  (30, 10, 'San Salvador Centro'),
  (31, 10, 'San Salvador Sur'),
  -- San Vicente (11)
  (32, 11, 'San Vicente Norte'),
  (33, 11, 'San Vicente Sur'),
  -- Santa Ana (12)
  (34, 12, 'Santa Ana Norte'),
  (35, 12, 'Santa Ana Centro'),
  (36, 12, 'Santa Ana Este'),
  (37, 12, 'Santa Ana Oeste'),
  -- Sonsonate (13)
  (38, 13, 'Sonsonate Norte'),
  (39, 13, 'Sonsonate Centro'),
  (40, 13, 'Sonsonate Este'),
  (41, 13, 'Sonsonate Oeste'),
  -- Usulután (14)
  (42, 14, 'Usulután Norte'),
  (43, 14, 'Usulután Este'),
  (44, 14, 'Usulután Oeste')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), id_departamento = VALUES(id_departamento);
