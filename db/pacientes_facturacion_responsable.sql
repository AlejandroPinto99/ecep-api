-- Migración: datos de facturación y del responsable del paciente.
--
-- Ambos campos son opcionales (NULL): los pacientes ya registrados quedan con
-- NULL y no requieren ningún cambio.
--
-- * correo_facturacion: correo al que se envían las facturas.
-- * dui_responsable: DUI del responsable, guardado solo con dígitos
--   ("012345678"); el frontend lo muestra como "01234567-8".

ALTER TABLE pacientes
  ADD COLUMN correo_facturacion VARCHAR(255) NULL COMMENT 'Correo para envío de facturas' AFTER nombres_madre,
  ADD COLUMN dui_responsable    VARCHAR(20)  NULL COMMENT 'DUI del responsable, solo dígitos' AFTER correo_facturacion;
