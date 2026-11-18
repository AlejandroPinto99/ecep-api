-- =====================================================================
-- Ampliación del catálogo parametros_historial_enfermedades
-- (clinica_pediatrica). Códigos CIE-10 (OMS/OPS, versión en español).
--
-- A) Antecedentes que el Access (Expediente Dra. Margarita) registraba y
--    que no estaban en el catálogo.
-- B) Antecedentes pediátricos frecuentes (AIEPI-OPS / AAP).
--
-- Idempotente: no duplica títulos (uq_enfermedad_titulo). orden_pantalla
-- continúa después del máximo actual.
-- =====================================================================

USE clinica_pediatrica;

SET @base := (SELECT COALESCE(MAX(orden_pantalla), 0) FROM parametros_historial_enfermedades);

INSERT INTO parametros_historial_enfermedades (titulo, codigo_cie10, orden_pantalla, activo)
SELECT n.titulo, n.codigo, @base + n.pos, 1
FROM (
    -- A) Desde el Access                                     columna Access
    SELECT  1 AS pos, 'Rubéola' AS titulo, 'B06' AS codigo     -- Rubeola
    UNION ALL SELECT  2, 'Parotiditis (paperas)',             'B26'    -- Paperas
    UNION ALL SELECT  3, 'Difteria',                          'A36'    -- Difteria
    UNION ALL SELECT  4, 'Amebiasis',                         'A06'    -- Amebiasis
    UNION ALL SELECT  5, 'Ictericia neonatal',                'P59'    -- Ictericia
    UNION ALL SELECT  6, 'Cianosis',                          'R23.0'  -- Cianosis
    UNION ALL SELECT  7, 'Infección respiratoria superior',   'J06'    -- IRS
    UNION ALL SELECT  8, 'Diarrea / gastroenteritis',         'A09'    -- Diarrea
    UNION ALL SELECT  9, 'Apendicitis',                       'K35'    -- Apendicitis
    -- B) Pediátricas frecuentes
    UNION ALL SELECT 10, 'Dengue',                            'A97'
    UNION ALL SELECT 11, 'Hepatitis A',                       'B15'
    UNION ALL SELECT 12, 'Tos ferina',                        'A37'
    UNION ALL SELECT 13, 'Sinusitis',                         'J32'
    UNION ALL SELECT 14, 'Dermatitis del pañal',              'L22'
    UNION ALL SELECT 15, 'Displasia del desarrollo de cadera','Q65'
    UNION ALL SELECT 16, 'Hernia inguinal',                   'K40'
    UNION ALL SELECT 17, 'Hernia umbilical',                  'K42'
    UNION ALL SELECT 18, 'Criptorquidia',                     'Q53'
    UNION ALL SELECT 19, 'Fimosis',                           'N47'
    UNION ALL SELECT 20, 'Enfermedad de Kawasaki',            'M30.3'
    UNION ALL SELECT 21, 'Pie plano',                         'M21.4'
    UNION ALL SELECT 22, 'Escabiosis',                        'B86'
) AS n
WHERE NOT EXISTS (SELECT 1 FROM parametros_historial_enfermedades p WHERE p.titulo = n.titulo);

SELECT id, titulo, codigo_cie10, orden_pantalla FROM parametros_historial_enfermedades ORDER BY orden_pantalla;
