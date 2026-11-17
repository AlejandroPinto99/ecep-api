-- Seed: distritos de El Salvador (los 262 municipios históricos, ahora distritos dentro
-- de los 44 municipios nuevos vigentes desde el 1 de mayo de 2024).
--
-- ADVERTENCIA: generado a partir de fuentes públicas/memoria del modelo (no transcrito de un decreto oficial).
-- El total (262) cuadra con la cifra oficial de la reforma, pero se recomienda verificar nombres y
-- agrupaciones contra una fuente oficial (Diario Oficial / TSE) antes de depender de esto en producción.
--
-- Requiere que `municipios` ya esté poblada (ver seed_municipios.sql).

INSERT INTO distritos (id_distrito, id_municipio, nombre) VALUES
  -- Ahuachapán Norte (1)
  (1, 1, 'Atiquizaya'), (2, 1, 'El Refugio'), (3, 1, 'San Lorenzo'), (4, 1, 'Turín'),
  -- Ahuachapán Centro (2)
  (5, 2, 'Ahuachapán'), (6, 2, 'Apaneca'), (7, 2, 'Concepción de Ataco'), (8, 2, 'Tacuba'),
  -- Ahuachapán Sur (3)
  (9, 3, 'Guaymango'), (10, 3, 'Jujutla'), (11, 3, 'San Francisco Menéndez'), (12, 3, 'San Pedro Puxtla'),

  -- Cabañas Este (4)
  (13, 4, 'Sensuntepeque'), (14, 4, 'Victoria'), (15, 4, 'Dolores'), (16, 4, 'Guacotecti'), (17, 4, 'San Isidro'),
  -- Cabañas Oeste (5)
  (18, 5, 'Ilobasco'), (19, 5, 'Tejutepeque'), (20, 5, 'Jutiapa'), (21, 5, 'Cinquera'),

  -- Chalatenango Norte (6)
  (22, 6, 'La Palma'), (23, 6, 'Citalá'), (24, 6, 'San Ignacio'),
  -- Chalatenango Centro (7)
  (25, 7, 'Nueva Concepción'), (26, 7, 'Tejutla'), (27, 7, 'La Reina'), (28, 7, 'Agua Caliente'),
  (29, 7, 'Dulce Nombre de María'), (30, 7, 'El Paraíso'), (31, 7, 'San Fernando'),
  (32, 7, 'San Francisco Morazán'), (33, 7, 'San Rafael'), (34, 7, 'Santa Rita'),
  -- Chalatenango Sur (8)
  (35, 8, 'Chalatenango'), (36, 8, 'Arcatao'), (37, 8, 'Azacualpa'), (38, 8, 'Comalapa'),
  (39, 8, 'Concepción Quezaltepeque'), (40, 8, 'El Carrizal'), (41, 8, 'La Laguna'), (42, 8, 'Las Vueltas'),
  (43, 8, 'Nombre de Jesús'), (44, 8, 'Nueva Trinidad'), (45, 8, 'Ojos de Agua'), (46, 8, 'Potonico'),
  (47, 8, 'San Antonio de La Cruz'), (48, 8, 'San Antonio Los Ranchos'), (49, 8, 'San Francisco Lempa'),
  (50, 8, 'San Isidro Labrador'), (51, 8, 'San José Cancasque'), (52, 8, 'San Miguel de Mercedes'),
  (53, 8, 'San José Las Flores'), (54, 8, 'San Luis del Carmen'),

  -- Cuscatlán Norte (9)
  (55, 9, 'Suchitoto'), (56, 9, 'San José Guayabal'), (57, 9, 'Oratorio de Concepción'),
  (58, 9, 'San Bartolomé Perulapía'), (59, 9, 'San Pedro Perulapán'),
  -- Cuscatlán Sur (10)
  (60, 10, 'Cojutepeque'), (61, 10, 'San Rafael Cedros'), (62, 10, 'Candelaria'), (63, 10, 'Monte San Juan'),
  (64, 10, 'El Carmen'), (65, 10, 'San Cristóbal'), (66, 10, 'Santa Cruz Michapa'), (67, 10, 'San Ramón'),
  (68, 10, 'El Rosario'), (69, 10, 'Santa Cruz Analquito'), (70, 10, 'Tenancingo'),

  -- La Libertad Norte (11)
  (71, 11, 'Quezaltepeque'), (72, 11, 'San Matías'), (73, 11, 'San Pablo Tacachico'),
  -- La Libertad Centro (12)
  (74, 12, 'San Juan Opico'), (75, 12, 'Ciudad Arce'),
  -- La Libertad Oeste (13)
  (76, 13, 'Colón'), (77, 13, 'Jayaque'), (78, 13, 'Sacacoyo'), (79, 13, 'Tepecoyo'), (80, 13, 'Talnique'),
  -- La Libertad Este (14)
  (81, 14, 'Antiguo Cuscatlán'), (82, 14, 'Huizúcar'), (83, 14, 'Nuevo Cuscatlán'),
  (84, 14, 'San José Villanueva'), (85, 14, 'Zaragoza'),
  -- La Libertad Costa (15)
  (86, 15, 'Chiltiupán'), (87, 15, 'Jicalapa'), (88, 15, 'La Libertad'), (89, 15, 'Tamanique'), (90, 15, 'Teotepeque'),
  -- La Libertad Sur (16)
  (91, 16, 'Comasagua'), (92, 16, 'Santa Tecla'),

  -- La Paz Oeste (17)
  (93, 17, 'Cuyultitán'), (94, 17, 'Olocuilta'), (95, 17, 'San Juan Talpa'), (96, 17, 'San Luis Talpa'),
  (97, 17, 'San Pedro Masahuat'), (98, 17, 'Tapalhuaca'), (99, 17, 'San Francisco Chinameca'),
  -- La Paz Centro (18)
  (100, 18, 'El Rosario'), (101, 18, 'Jerusalén'), (102, 18, 'Mercedes La Ceiba'), (103, 18, 'Paraíso de Osorio'),
  (104, 18, 'San Antonio Masahuat'), (105, 18, 'San Emigdio'), (106, 18, 'San Juan Tepezontes'),
  (107, 18, 'San Luis La Herradura'), (108, 18, 'San Miguel Tepezontes'), (109, 18, 'San Pedro Nonualco'),
  (110, 18, 'Santa María Ostuma'), (111, 18, 'Santiago Nonualco'),
  -- La Paz Este (19)
  (112, 19, 'San Juan Nonualco'), (113, 19, 'San Rafael Obrajuelo'), (114, 19, 'Zacatecoluca'),

  -- La Unión Norte (20)
  (115, 20, 'Anamorós'), (116, 20, 'Bolívar'), (117, 20, 'Concepción de Oriente'), (118, 20, 'El Sauce'),
  (119, 20, 'Lislique'), (120, 20, 'Nueva Esparta'), (121, 20, 'Pasaquina'), (122, 20, 'Polorós'),
  (123, 20, 'San José La Fuente'), (124, 20, 'Santa Rosa de Lima'),
  -- La Unión Sur (21)
  (125, 21, 'Conchagua'), (126, 21, 'El Carmen'), (127, 21, 'Intipucá'), (128, 21, 'La Unión'),
  (129, 21, 'Meanguera del Golfo'), (130, 21, 'San Alejo'), (131, 21, 'Yayantique'), (132, 21, 'Yucuaiquín'),

  -- Morazán Norte (22)
  (133, 22, 'Arambala'), (134, 22, 'Cacaopera'), (135, 22, 'Corinto'), (136, 22, 'El Rosario'),
  (137, 22, 'Joateca'), (138, 22, 'Jocoaitique'), (139, 22, 'Meanguera'), (140, 22, 'Perquín'),
  (141, 22, 'San Fernando'), (142, 22, 'San Isidro'), (143, 22, 'Torola'),
  -- Morazán Sur (23)
  (144, 23, 'Chilanga'), (145, 23, 'Delicias de Concepción'), (146, 23, 'El Divisadero'), (147, 23, 'Gualococti'),
  (148, 23, 'Guatajiagua'), (149, 23, 'Jocoro'), (150, 23, 'Lolotiquillo'), (151, 23, 'Osicala'),
  (152, 23, 'San Carlos'), (153, 23, 'San Francisco Gotera'), (154, 23, 'San Simón'), (155, 23, 'Sensembra'),
  (156, 23, 'Sociedad'), (157, 23, 'Yamabal'), (158, 23, 'Yoloaiquín'),

  -- San Miguel Norte (24)
  (159, 24, 'Ciudad Barrios'), (160, 24, 'Sesori'), (161, 24, 'Nuevo Edén de San Juan'), (162, 24, 'San Gerardo'),
  (163, 24, 'San Luis de La Reina'), (164, 24, 'Carolina'), (165, 24, 'San Antonio del Mosco'), (166, 24, 'Chapeltique'),
  -- San Miguel Centro (25)
  (167, 25, 'San Miguel'), (168, 25, 'Comacarán'), (169, 25, 'Uluazapa'), (170, 25, 'Moncagua'),
  (171, 25, 'Quelepa'), (172, 25, 'Chirilagua'),
  -- San Miguel Oeste (26)
  (173, 26, 'Chinameca'), (174, 26, 'Nueva Guadalupe'), (175, 26, 'Lolotique'), (176, 26, 'San Jorge'),
  (177, 26, 'San Rafael Oriente'), (178, 26, 'El Tránsito'),

  -- San Salvador Norte (27)
  (179, 27, 'Aguilares'), (180, 27, 'El Paisnal'), (181, 27, 'Guazapa'),
  -- San Salvador Oeste (28)
  (182, 28, 'Apopa'), (183, 28, 'Nejapa'),
  -- San Salvador Este (29)
  (184, 29, 'Ilopango'), (185, 29, 'San Martín'), (186, 29, 'Soyapango'), (187, 29, 'Tonacatepeque'),
  -- San Salvador Centro (30)
  (188, 30, 'Ayutuxtepeque'), (189, 30, 'Mejicanos'), (190, 30, 'San Salvador'), (191, 30, 'Cuscatancingo'),
  (192, 30, 'Ciudad Delgado'),
  -- San Salvador Sur (31)
  (193, 31, 'Panchimalco'), (194, 31, 'Rosario de Mora'), (195, 31, 'San Marcos'), (196, 31, 'Santo Tomás'),
  (197, 31, 'Santiago Texacuangos'),

  -- San Vicente Norte (32)
  (198, 32, 'Apastepeque'), (199, 32, 'Santa Clara'), (200, 32, 'San Ildefonso'), (201, 32, 'San Esteban Catarina'),
  (202, 32, 'San Sebastián'), (203, 32, 'San Lorenzo'), (204, 32, 'Santo Domingo'),
  -- San Vicente Sur (33)
  (205, 33, 'San Vicente'), (206, 33, 'Guadalupe'), (207, 33, 'Verapaz'), (208, 33, 'Tepetitán'),
  (209, 33, 'Tecoluca'), (210, 33, 'San Cayetano Istepeque'),

  -- Santa Ana Norte (34)
  (211, 34, 'Masahuat'), (212, 34, 'Metapán'), (213, 34, 'Santa Rosa Guachipilín'), (214, 34, 'Texistepeque'),
  -- Santa Ana Centro (35)
  (215, 35, 'Santa Ana'),
  -- Santa Ana Este (36)
  (216, 36, 'Coatepeque'), (217, 36, 'El Congo'),
  -- Santa Ana Oeste (37)
  (218, 37, 'Candelaria de la Frontera'), (219, 37, 'Chalchuapa'), (220, 37, 'El Porvenir'),
  (221, 37, 'San Antonio Pajonal'), (222, 37, 'San Sebastián Salitrillo'), (223, 37, 'Santiago de La Frontera'),

  -- Sonsonate Norte (38)
  (224, 38, 'Juayúa'), (225, 38, 'Nahuizalco'), (226, 38, 'Salcoatitán'), (227, 38, 'Santa Catarina Masahuat'),
  -- Sonsonate Centro (39)
  (228, 39, 'Sonsonate'), (229, 39, 'Sonzacate'), (230, 39, 'Nahulingo'), (231, 39, 'San Antonio del Monte'),
  (232, 39, 'Santo Domingo de Guzmán'),
  -- Sonsonate Este (40)
  (233, 40, 'Izalco'), (234, 40, 'Armenia'), (235, 40, 'Caluco'), (236, 40, 'San Julián'),
  (237, 40, 'Cuisnahuat'), (238, 40, 'Santa Isabel Ishuatán'),
  -- Sonsonate Oeste (41)
  (239, 41, 'Acajutla'),

  -- Usulután Norte (42)
  (240, 42, 'Santiago de María'), (241, 42, 'Alegría'), (242, 42, 'Berlín'), (243, 42, 'Mercedes Umaña'),
  (244, 42, 'Jucuapa'), (245, 42, 'El Triunfo'), (246, 42, 'Estanzuelas'), (247, 42, 'San Buenaventura'),
  (248, 42, 'Nueva Granada'),
  -- Usulután Este (43)
  (249, 43, 'Usulután'), (250, 43, 'Jucuarán'), (251, 43, 'San Dionisio'), (252, 43, 'Concepción Batres'),
  (253, 43, 'Santa María'), (254, 43, 'Ozatlán'), (255, 43, 'Tecapán'), (256, 43, 'Santa Elena'),
  (257, 43, 'California'), (258, 43, 'Ereguayquín'),
  -- Usulután Oeste (44)
  (259, 44, 'Jiquilisco'), (260, 44, 'Puerto El Triunfo'), (261, 44, 'San Agustín'), (262, 44, 'San Francisco Javier')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), id_municipio = VALUES(id_municipio);
