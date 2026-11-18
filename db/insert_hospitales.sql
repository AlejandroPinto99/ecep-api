-- =====================================================================
-- Catálogo de hospitales a partir de Pacientes.[Lugar de nacimiento]
-- (Expediente Electrónico Dra. Margarita Aracely.accdb, 2,556 pacientes,
--  433 valores distintos en "Lugar de nacimiento").
--
-- Destino: MySQL, base clinica_pediatrica, tabla hospitales
--          (id_hospital AUTO_INCREMENT, nombre, sector, id_distrito)
--
-- Requiere distritos cargados (FK fk_hospital_distrito). Idempotente por nombre.
--
-- id_distrito según seed_distritos.sql (190 San Salvador, 186 Soyapango,
-- 184 Ilopango, 189 Mejicanos, 92 Santa Tecla, ...).
-- Los marcados con "VERIFICAR" son ubicaciones que conviene confirmar.
--
-- No se cargan como hospital: países/ciudades sin hospital identificable
-- (EUA, ESPAÑA, SAN SALVADOR, SOYAPANGO...), nombres de personas cargados
-- por error, "EN CASA", "EXTRAHOSPITALARIO" y vacíos (80 registros).
-- =====================================================================

USE clinica_pediatrica;

INSERT INTO hospitales (nombre, sector, id_distrito)
SELECT n.nombre, n.sector, n.id_distrito
FROM (
    --                                                                       registros aprox. / variantes en Access
    SELECT 'Hospital Ginecológico'                     AS nombre, 'Privado' AS sector, 190 AS id_distrito  -- ~40   GINECOLOGICO, CENTRO GINECOLOGICO
    UNION ALL SELECT 'Hospital 1° de Mayo',                      'ISSS',    190  -- ~700  PRIMERO DE MAYO, 1 DE MAYO ISSS, PRIEMRO DE MAYO
    UNION ALL SELECT 'Hospital Regional ISSS Amatepec',          'ISSS',    186  -- ~480  AMATEPEC, AMATEPEC ISSS, ISSS AMATEPEC, AMATAPEC, ISSS SOYAPANGO
    UNION ALL SELECT 'Hospital Nacional de la Mujer (Maternidad)', 'Público', 190  -- ~235  MATERNIDAD, HOSPITAL DE MATERNIDAD, HOSPITAL NACIONAL DE LA MUJER
    UNION ALL SELECT 'Hospital de la Mujer',                     'Privado', 190  -- ~185  HOSPITAL DE LA MUJER, HOSPITAL DELA MUJER, H DE LA MUJER (Col. Escalón)
    UNION ALL SELECT 'Hospital Molina',                          'Privado', 190  -- ~235  HOSPITAL MOLINA, MOLINA, H. MOLINA            (VERIFICAR distrito)
    UNION ALL SELECT 'Hospital Nacional San Bartolo',            'Público', 184  -- ~115  SAN BARTOLO, HOSPITAL SAN BARTOLO, ILOPANGO
    UNION ALL SELECT 'Hospital Nacional Zacamil',                'Público', 189  -- ~110  ZACAMIL, HOSPITAL ZACAMIL, POLICLINICO ZACAMIL, ZACAMIL ISSS
    UNION ALL SELECT 'Hospital Pro-Familia',                     'Privado', 190  -- ~50   PROFAMILIA, PRO FAMILIA, HOSPITAL PROFAMILIA
    UNION ALL SELECT 'Hospital de Diagnóstico',                  'Privado', 190  -- ~10   HOSPITAL DE DIAGNOSTICO, CENTRO DIAGNOSTICO
    UNION ALL SELECT 'Hospital Nacional San Rafael',             'Público',  92  -- ~8    HOSPITAL SAN RAFAEL, SAN RAFAEL SANTA TECLA
    UNION ALL SELECT 'Hospital Nacional Saldaña',                'Público', 190  -- ~8    HOSPITAL SALDAÑA, ZALDAÑA
    UNION ALL SELECT 'Hospital Nacional de Cojutepeque',         'Público',  60  -- ~22   COJUTEPEQUE, HOSPITAL DE COJUTEPEQUE, NUESTRA SEÑORA DE FATIMA
    UNION ALL SELECT 'Hospital Guadalupano',                     'Privado',  60  -- 2     HOSPITAL GUADALUPANO COJUTEPEQUE
    UNION ALL SELECT 'Hospital Farela',                          'Privado', 190  -- ~6    FARELA, FARELLA                          (VERIFICAR distrito)
    UNION ALL SELECT 'Hospital Bautista',                        'Privado', 190  -- 2     BAUTISTA, HOSPITAL BAUTISTA
    UNION ALL SELECT 'Hospital Militar Central',                 'Militar', 190  -- 2     MILITAR, HOSPITAL MILITAR
    UNION ALL SELECT 'Hospital Nacional de Sonsonate',           'Público', 228  -- ~13   SONSONATE, HOSPITAL NACIONAL DE SONSONATE
    UNION ALL SELECT 'Hospital Nacional San Juan de Dios Santa Ana', 'Público', 215 -- ~7  SANTA ANA, SAN JUAN DE DIOS SANTA ANA
    UNION ALL SELECT 'Hospital Regional ISSS Santa Ana',         'ISSS',    215  -- 3     ISSS SANTA ANA, HOSPITAL DEL ISS SANTA ANA
    UNION ALL SELECT 'Hospital Nacional San Juan de Dios San Miguel', 'Público', 167 -- ~3  SAN JUAN DE DIOS SAN MIGUEL, HOSPITAL DE SAN MIGUEL
    UNION ALL SELECT 'Hospital Regional ISSS San Miguel',        'ISSS',    167  -- 1     HOSPITAL REGIONAL DE SAN MIGUEL
    UNION ALL SELECT 'Hospital Nacional Santa Gertrudis',        'Público', 205  -- ~6    SAN VICENTE, HOSPITAL SANTA GERTRUDIS
    UNION ALL SELECT 'Hospital Nacional Santa Teresa',           'Público', 114  -- ~5    ZACATECOLUCA, SANTA TERESA ZACATECOLUCA
    UNION ALL SELECT 'Hospital Nacional de Suchitoto',           'Público',  55  -- 3     SUCHITOTO, HOSPITAL DE SUCHITOTO
    UNION ALL SELECT 'Hospital Nacional de Ilobasco',            'Público',  18  -- 2     ILOBASCO, HOSPITAL DE ILOBASCO
    UNION ALL SELECT 'Hospital Nacional de La Unión',            'Público', 128  -- 1     HOSPITAL NACIONAL DE LA UNION
    UNION ALL SELECT 'Hospital Nacional de Nueva Guadalupe',     'Público', 174  -- 1     HOSPITAL NUEVA GUADALUPE
) AS n
WHERE NOT EXISTS (SELECT 1 FROM hospitales h WHERE h.nombre = n.nombre);

SELECT id_hospital, nombre, sector, id_distrito FROM hospitales ORDER BY id_hospital;
