-- Seed: esquema de vacunación de rutina de la AAP (American Academy of Pediatrics).
--
-- Fuente: "2026 Recommended Child and Adolescent Immunization Schedule for Ages
-- 18 Years or Younger, United States" — AAP, notas "Routine vaccination"
-- (https://downloads.aap.org/AAP/PDF/AAP-Immunization-Schedule.pdf).
--
-- Cubre el esquema de RUTINA de un niño sano. NO incluye esquemas de rezago
-- (catch-up), situaciones especiales/alto riesgo, viajes, ni vacunas que no aplican
-- a una clínica pediátrica fuera de EE. UU.:
--   * Dengue: solo zonas endémicas de EE. UU. con infección previa confirmada.
--   * Mpox, PPSV23: solo grupos de riesgo.
--   * Vacuna VSR materna (Abrysvo) y Tdap en embarazo: se aplican a la madre.
--
-- Edades en meses. "4–6 años" se lee "hasta" el día antes de cumplir 7 → 48–83.
-- Verificar contra la versión vigente del esquema antes de cada actualización.
--
-- Es idempotente: se puede volver a ejecutar para actualizar edades/notas.

INSERT INTO esquemas_vacunacion (nombre, descripcion, fuente) VALUES
  ('AAP 2026',
   'Esquema de rutina de la American Academy of Pediatrics, 0 a 18 años',
   'AAP 2026 Recommended Child and Adolescent Immunization Schedule — https://downloads.aap.org/AAP/PDF/AAP-Immunization-Schedule.pdf')
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion), fuente = VALUES(fuente);

INSERT INTO vacunas (nombre, siglas, previene) VALUES
  ('Anticuerpo monoclonal contra VSR (nirsevimab / clesrovimab)', 'VSR-mAb', 'Virus sincitial respiratorio'),
  ('Hepatitis B', 'HepB', 'Hepatitis B'),
  ('Rotavirus', 'RV', 'Gastroenteritis por rotavirus'),
  ('Difteria, tétanos y tos ferina acelular', 'DTaP', 'Difteria, tétanos, tos ferina'),
  ('Haemophilus influenzae tipo b', 'Hib', 'Meningitis, neumonía y epiglotitis por Hib'),
  ('Neumococo conjugada (PCV15 / PCV20)', 'PCV', 'Neumonía, meningitis y otitis por neumococo'),
  ('Polio inactivada', 'IPV', 'Poliomielitis'),
  ('COVID-19', 'COVID-19', 'COVID-19'),
  ('Influenza', 'Influenza', 'Influenza'),
  ('Sarampión, paperas y rubéola', 'SPR', 'Sarampión, paperas, rubéola'),
  ('Varicela', 'VAR', 'Varicela'),
  ('Hepatitis A', 'HepA', 'Hepatitis A'),
  ('Tétanos, difteria y tos ferina acelular (adolescentes)', 'Tdap', 'Tétanos, difteria, tos ferina'),
  ('Virus del papiloma humano', 'VPH', 'Cáncer cervicouterino y otros cánceres por VPH'),
  ('Meningococo ACWY', 'MenACWY', 'Enfermedad meningocócica serogrupos A, C, W, Y'),
  ('Meningococo B', 'MenB', 'Enfermedad meningocócica serogrupo B')
ON DUPLICATE KEY UPDATE siglas = VALUES(siglas), previene = VALUES(previene);

-- (vacuna, etiqueta, desde, hasta, límite, es_rutina, nota, orden)
INSERT INTO esquema_vacunacion_dosis
  (id_esquema, id_vacuna, etiqueta, edad_desde_meses, edad_hasta_meses, edad_limite_meses, es_rutina, nota, orden_pantalla)
SELECT e.id_esquema, v.id_vacuna, d.etiqueta, d.desde, d.hasta, d.limite, d.rutina, d.nota, d.orden
FROM (
  SELECT 'Anticuerpo monoclonal contra VSR (nirsevimab / clesrovimab)' AS vacuna, 'Dosis única' AS etiqueta, 0 AS desde, 7 AS hasta, 7 AS limite, 1 AS rutina,
         'Menores de 8 meses en su primera temporada de VSR, si la madre no recibió la vacuna VSR en el embarazo (o la recibió menos de 14 días antes del parto). Nacidos en temporada: en la primera semana de vida; fuera de temporada: antes o durante la temporada.' AS nota, 10 AS orden
  UNION ALL SELECT 'Hepatitis B', '1ª dosis', 0, 0, NULL, 1, 'Dentro de las 24 horas del nacimiento si pesa 2000 g o más y está estable.', 20
  UNION ALL SELECT 'Hepatitis B', '2ª dosis', 1, 2, NULL, 1, NULL, 21
  UNION ALL SELECT 'Hepatitis B', '3ª dosis', 6, 18, NULL, 1, 'Dosis final: edad mínima 24 semanas.', 22
  UNION ALL SELECT 'Rotavirus', '1ª dosis', 2, 2, 3, 1, 'No iniciar la serie a partir de las 15 semanas de edad.', 30
  UNION ALL SELECT 'Rotavirus', '2ª dosis', 4, 4, 8, 1, 'Edad máxima para la dosis final: 8 meses.', 31
  UNION ALL SELECT 'Rotavirus', '3ª dosis', 6, 6, 8, 1, 'Solo con RotaTeq (3 dosis). Rotarix es de 2 dosis. Si alguna dosis fue RotaTeq o se desconoce, completar 3.', 32
  UNION ALL SELECT 'Difteria, tétanos y tos ferina acelular', '1ª dosis', 2, 2, NULL, 1, NULL, 40
  UNION ALL SELECT 'Difteria, tétanos y tos ferina acelular', '2ª dosis', 4, 4, NULL, 1, NULL, 41
  UNION ALL SELECT 'Difteria, tétanos y tos ferina acelular', '3ª dosis', 6, 6, NULL, 1, NULL, 42
  UNION ALL SELECT 'Difteria, tétanos y tos ferina acelular', '1er refuerzo', 15, 18, NULL, 1, 'Puede aplicarse desde los 12 meses si pasaron al menos 6 meses desde la 3ª dosis.', 43
  UNION ALL SELECT 'Difteria, tétanos y tos ferina acelular', '2º refuerzo', 48, 83, NULL, 1, '4 a 6 años. No es necesaria si el 1er refuerzo se aplicó a los 4 años o más y 6 meses después de la 3ª dosis.', 44
  UNION ALL SELECT 'Haemophilus influenzae tipo b', '1ª dosis', 2, 2, 59, 1, NULL, 50
  UNION ALL SELECT 'Haemophilus influenzae tipo b', '2ª dosis', 4, 4, 59, 1, NULL, 51
  UNION ALL SELECT 'Haemophilus influenzae tipo b', '3ª dosis', 6, 6, 59, 1, 'No se aplica con PedvaxHIB (serie primaria de 2 dosis a los 2 y 4 meses).', 52
  UNION ALL SELECT 'Haemophilus influenzae tipo b', 'Refuerzo', 12, 15, 59, 1, 'Vaxelis no se recomienda como refuerzo. No se requiere rezago en niños sanos de 5 años o más.', 53
  UNION ALL SELECT 'Neumococo conjugada (PCV15 / PCV20)', '1ª dosis', 2, 2, 59, 1, NULL, 60
  UNION ALL SELECT 'Neumococo conjugada (PCV15 / PCV20)', '2ª dosis', 4, 4, 59, 1, NULL, 61
  UNION ALL SELECT 'Neumococo conjugada (PCV15 / PCV20)', '3ª dosis', 6, 6, 59, 1, NULL, 62
  UNION ALL SELECT 'Neumococo conjugada (PCV15 / PCV20)', '4ª dosis', 12, 15, 59, 1, 'Niños sanos de 2 a 4 años con serie incompleta: 1 dosis.', 63
  UNION ALL SELECT 'Polio inactivada', '1ª dosis', 2, 2, NULL, 1, NULL, 70
  UNION ALL SELECT 'Polio inactivada', '2ª dosis', 4, 4, NULL, 1, NULL, 71
  UNION ALL SELECT 'Polio inactivada', '3ª dosis', 6, 18, NULL, 1, NULL, 72
  UNION ALL SELECT 'Polio inactivada', '4ª dosis', 48, 83, NULL, 1, 'Dosis final a partir de los 4 años y al menos 6 meses después de la anterior.', 73
  UNION ALL SELECT 'COVID-19', '1ª dosis', 6, 23, 23, 1, 'Rutina para todos los niños de 6 a 23 meses (Moderna Spikevax). De 2 a 18 años solo en grupos de riesgo o si los padres lo desean.', 80
  UNION ALL SELECT 'COVID-19', '2ª dosis', 7, 23, 23, 1, '4 a 8 semanas después de la 1ª dosis (niños no vacunados previamente).', 81
  UNION ALL SELECT 'Influenza', '1ª dosis (primera temporada)', 6, NULL, NULL, 1, 'Anual a partir de los 6 meses. Esta fila registra la primera temporada; las dosis anuales siguientes no están en el esquema.', 90
  UNION ALL SELECT 'Influenza', '2ª dosis (primera temporada)', 7, NULL, NULL, 1, 'De 6 meses a 8 años con menos de 2 dosis previas: 2 dosis separadas al menos 4 semanas.', 91
  UNION ALL SELECT 'Sarampión, paperas y rubéola', '1ª dosis', 12, 15, NULL, 1, 'Puede usarse SPR o SPRV (con varicela).', 100
  UNION ALL SELECT 'Sarampión, paperas y rubéola', '2ª dosis', 48, 83, NULL, 1, '4 a 6 años. Para la 2ª dosis se prefiere SPRV.', 101
  UNION ALL SELECT 'Varicela', '1ª dosis', 12, 15, NULL, 1, 'Puede usarse VAR o SPRV.', 110
  UNION ALL SELECT 'Varicela', '2ª dosis', 48, 83, NULL, 1, '4 a 6 años. Puede aplicarse desde 3 meses después de la 1ª dosis.', 111
  UNION ALL SELECT 'Hepatitis A', '1ª dosis', 12, 23, NULL, 1, NULL, 120
  UNION ALL SELECT 'Hepatitis A', '2ª dosis', 18, 23, NULL, 1, 'Al menos 6 meses después de la 1ª dosis.', 121
  UNION ALL SELECT 'Tétanos, difteria y tos ferina acelular (adolescentes)', 'Refuerzo', 132, 155, NULL, 1, '11 a 12 años.', 130
  UNION ALL SELECT 'Virus del papiloma humano', '1ª dosis', 108, 155, NULL, 1, 'Iniciar entre los 9 y 12 años. Si se inicia a los 15 años o más, son 3 dosis (0, 1–2 y 6 meses).', 140
  UNION ALL SELECT 'Virus del papiloma humano', '2ª dosis', 114, 167, NULL, 1, '6 a 12 meses después de la 1ª dosis (serie de 2 dosis si se inicia entre 9 y 14 años).', 141
  UNION ALL SELECT 'Meningococo ACWY', '1ª dosis', 132, 155, NULL, 1, '11 a 12 años.', 150
  UNION ALL SELECT 'Meningococo ACWY', 'Refuerzo', 192, 203, NULL, 1, '16 años.', 151
  UNION ALL SELECT 'Meningococo B', '1ª dosis', 192, 227, NULL, 0, 'Decisión clínica compartida, 16 a 23 años (preferible 16 a 18).', 160
  UNION ALL SELECT 'Meningococo B', '2ª dosis', 198, 227, NULL, 0, 'Al menos 6 meses después de la 1ª dosis, misma marca (Bexsero o Trumenba).', 161
) d
JOIN vacunas v ON v.nombre = d.vacuna
JOIN esquemas_vacunacion e ON e.nombre = 'AAP 2026'
ON DUPLICATE KEY UPDATE
  edad_desde_meses = VALUES(edad_desde_meses),
  edad_hasta_meses = VALUES(edad_hasta_meses),
  edad_limite_meses = VALUES(edad_limite_meses),
  es_rutina = VALUES(es_rutina),
  nota = VALUES(nota),
  orden_pantalla = VALUES(orden_pantalla);
