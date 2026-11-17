-- Seed: departamentos de El Salvador (orden alfabético)
INSERT INTO departamentos (id_departamento, nombre) VALUES
  (1,  'Ahuachapán'),
  (2,  'Cabañas'),
  (3,  'Chalatenango'),
  (4,  'Cuscatlán'),
  (5,  'La Libertad'),
  (6,  'La Paz'),
  (7,  'La Unión'),
  (8,  'Morazán'),
  (9,  'San Miguel'),
  (10, 'San Salvador'),
  (11, 'San Vicente'),
  (12, 'Santa Ana'),
  (13, 'Sonsonate'),
  (14, 'Usulután')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);
