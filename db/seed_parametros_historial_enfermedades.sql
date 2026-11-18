-- Seed: catálogo de antecedentes patológicos / enfermedades para la historia clínica pediátrica.
--
-- PROPUESTA de punto de partida (no es un estándar fijo ni una lista oficial): un listado típico
-- de antecedentes que se preguntan en pediatría. Edítala libremente (agregar, quitar, reordenar
-- vía orden_pantalla, desactivar vía activo) según lo que la clínica realmente quiera registrar.
--
-- Los códigos CIE-10 son a nivel de categoría (3 caracteres) salvo donde hay un subcódigo muy
-- estándar y de uso común; se dejaron a propósito a ese nivel para evitar imprecisión clínica.
-- Verifícalos contra la tabla CIE-10 vigente antes de depender de ellos para fines de reporte.

INSERT INTO parametros_historial_enfermedades (titulo, codigo_cie10, orden_pantalla, activo) VALUES
  ('Asma', 'J45', 1, 1),
  ('Rinitis alérgica', 'J30', 2, 1),
  ('Dermatitis atópica', 'L20', 3, 1),
  ('Alergia alimentaria', 'T78', 4, 1),
  ('Alergia a medicamentos', 'Z88', 5, 1),
  ('Convulsiones febriles', 'R56.0', 6, 1),
  ('Epilepsia', 'G40', 7, 1),
  ('Cardiopatía congénita', 'Q24', 8, 1),
  ('Soplo cardíaco funcional', 'R01.1', 9, 1),
  ('Diabetes mellitus', 'E10', 10, 1),
  ('Hipotiroidismo congénito', 'E03.1', 11, 1),
  ('Anemia', 'D64', 12, 1),
  ('Desnutrición', 'E46', 13, 1),
  ('Obesidad', 'E66', 14, 1),
  ('Reflujo gastroesofágico', 'K21', 15, 1),
  ('Estreñimiento crónico', 'K59.0', 16, 1),
  ('Infección de vías urinarias recurrente', 'N39.0', 17, 1),
  ('Otitis media recurrente', 'H66', 18, 1),
  ('Amigdalitis recurrente', 'J03', 19, 1),
  ('Neumonía', 'J18', 20, 1),
  ('Bronquiolitis', 'J21', 21, 1),
  ('Varicela', 'B01', 22, 1),
  ('Sarampión', 'B05', 23, 1),
  ('Parasitosis intestinal', 'B82', 24, 1),
  ('Trastorno del espectro autista', 'F84', 25, 1),
  ('Trastorno por déficit de atención e hiperactividad', 'F90', 26, 1),
  ('Retraso del desarrollo psicomotor', 'F88', 27, 1),
  ('Fiebre reumática', 'I00', 28, 1),
  ('Tuberculosis', 'A16', 29, 1),
  -- Antecedentes que registraba el expediente en Access (migración)
  ('Rubéola', 'B06', 30, 1),
  ('Parotiditis (paperas)', 'B26', 31, 1),
  ('Difteria', 'A36', 32, 1),
  ('Amebiasis', 'A06', 33, 1),
  ('Ictericia neonatal', 'P59', 34, 1),
  ('Cianosis', 'R23.0', 35, 1),
  ('Infección respiratoria superior', 'J06', 36, 1),
  ('Diarrea / gastroenteritis', 'A09', 37, 1),
  ('Apendicitis', 'K35', 38, 1),
  -- Antecedentes pediátricos frecuentes (AIEPI-OPS / AAP)
  ('Dengue', 'A97', 39, 1),
  ('Hepatitis A', 'B15', 40, 1),
  ('Tos ferina', 'A37', 41, 1),
  ('Sinusitis', 'J32', 42, 1),
  ('Dermatitis del pañal', 'L22', 43, 1),
  ('Displasia del desarrollo de cadera', 'Q65', 44, 1),
  ('Hernia inguinal', 'K40', 45, 1),
  ('Hernia umbilical', 'K42', 46, 1),
  ('Criptorquidia', 'Q53', 47, 1),
  ('Fimosis', 'N47', 48, 1),
  ('Enfermedad de Kawasaki', 'M30.3', 49, 1),
  ('Pie plano', 'M21.4', 50, 1),
  ('Escabiosis', 'B86', 51, 1)
ON DUPLICATE KEY UPDATE
  codigo_cie10 = VALUES(codigo_cie10),
  orden_pantalla = VALUES(orden_pantalla),
  activo = VALUES(activo);
