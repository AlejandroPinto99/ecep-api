-- Seed: catálogo de sustancias que se pregunta si la madre ingirió durante el embarazo.
--
-- PROPUESTA de punto de partida (no es una lista oficial ni cerrada): sustancias que suelen
-- preguntarse en antecedentes prenatales. Edítala libremente según lo que la clínica quiera registrar.

INSERT INTO sustancias (nombre) VALUES
  ('Alcohol'),
  ('Tabaco'),
  ('Marihuana'),
  ('Cocaína'),
  ('Anfetaminas'),
  ('Opioides'),
  ('Inhalantes'),
  ('Cafeína en exceso'),
  ('Automedicación'),
  ('Antiinflamatorios no esteroideos (AINEs)'),
  ('Ácido valproico'),
  ('Isotretinoína')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);
