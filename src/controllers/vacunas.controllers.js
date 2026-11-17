import { pool } from "../db.js";

const toNull = (value) =>
  value === undefined || value === null || (typeof value === "string" && value.trim() === "")
    ? null
    : value;

// Estado de una dosis para un paciente. No se guarda: se calcula cada vez con la
// edad actual, así nunca queda desactualizado ni hay que migrar al cambiar el esquema.
//   Aplicada     → hay registro en vacunas_aplicadas
//   No aplica    → ya pasó la edad límite (p. ej. rotavirus después de 8 meses)
//   Pendiente    → todavía no llega a la edad recomendada
//   Opcional     → decisión clínica compartida (nunca se marca como atrasada)
//   Corresponde  → está dentro del rango recomendado (o sin fin de rango)
//   Atrasada     → ya pasó el rango recomendado y no se aplicó
const estadoDosis = (dosis, edad) => {
  if (dosis.id_aplicacion) return "Aplicada";
  if (dosis.edad_limite_meses !== null && edad > dosis.edad_limite_meses) return "No aplica";
  if (edad < dosis.edad_desde_meses) return "Pendiente";
  if (!dosis.es_rutina) return "Opcional";
  if (dosis.edad_hasta_meses === null || edad <= dosis.edad_hasta_meses) return "Corresponde";
  return "Atrasada";
};

// Esquemas disponibles (AAP, nacional, ...)
export const getVaccinationSchemes = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id_esquema, nombre, descripcion, fuente
       FROM esquemas_vacunacion
       WHERE activo = 1
       ORDER BY id_esquema`,
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Esquema completo de un paciente con el estado de cada dosis.
// ?esquema=<id>; si no se manda se usa el primer esquema activo.
export const getPatientVaccines = async (req, res) => {
  try {
    const { patient_id } = req.params;

    const [[paciente]] = await pool.query(
      `SELECT id_paciente, fecha_nacimiento,
              TIMESTAMPDIFF(MONTH, fecha_nacimiento, CURDATE()) AS edad_meses
       FROM pacientes WHERE id_paciente = ?`,
      [patient_id],
    );
    if (!paciente) {
      return res.status(404).json({ message: "Paciente no encontrado" });
    }

    const [[esquema]] = req.query.esquema
      ? await pool.query(
          `SELECT id_esquema, nombre, descripcion, fuente FROM esquemas_vacunacion
           WHERE id_esquema = ? AND activo = 1`,
          [req.query.esquema],
        )
      : await pool.query(
          `SELECT id_esquema, nombre, descripcion, fuente FROM esquemas_vacunacion
           WHERE activo = 1 ORDER BY id_esquema LIMIT 1`,
        );
    if (!esquema) {
      return res.status(404).json({ message: "Esquema de vacunación no encontrado" });
    }

    const [rows] = await pool.query(
      `SELECT
        d.id_dosis,
        v.id_vacuna,
        v.nombre AS vacuna,
        v.siglas,
        v.previene,
        d.etiqueta,
        d.edad_desde_meses,
        d.edad_hasta_meses,
        d.edad_limite_meses,
        d.es_rutina,
        d.nota,
        a.id_aplicacion,
        a.aplicada_externamente,
        a.fecha_aplicacion,
        a.lote,
        a.lugar,
        a.observacion,
        a.id_consulta
      FROM esquema_vacunacion_dosis d
      JOIN vacunas v ON v.id_vacuna = d.id_vacuna
      LEFT JOIN vacunas_aplicadas a
        ON a.id_dosis = d.id_dosis AND a.id_paciente = ?
      WHERE d.id_esquema = ? AND d.activo = 1 AND v.activo = 1
      ORDER BY d.edad_desde_meses, d.orden_pantalla`,
      [patient_id, esquema.id_esquema],
    );

    const edad = paciente.edad_meses;
    const dosis = rows.map((r) => ({
      id_dosis: r.id_dosis,
      id_vacuna: r.id_vacuna,
      vacuna: r.vacuna,
      siglas: r.siglas,
      previene: r.previene,
      etiqueta: r.etiqueta,
      edad_desde_meses: r.edad_desde_meses,
      edad_hasta_meses: r.edad_hasta_meses,
      edad_limite_meses: r.edad_limite_meses,
      es_rutina: !!r.es_rutina,
      nota: r.nota,
      estado: estadoDosis(r, edad),
      aplicacion: r.id_aplicacion
        ? {
            id_aplicacion: r.id_aplicacion,
            aplicada_externamente: !!r.aplicada_externamente,
            fecha_aplicacion: r.fecha_aplicacion,
            lote: r.lote,
            lugar: r.lugar,
            observacion: r.observacion,
            id_consulta: r.id_consulta,
          }
        : null,
    }));

    // Resumen solo sobre las dosis que ya le corresponden por edad
    const exigibles = dosis.filter((d) => d.es_rutina && d.edad_desde_meses <= edad);
    const contar = (estado) => dosis.filter((d) => d.estado === estado).length;

    res.json({
      paciente: { id_paciente: paciente.id_paciente, edad_meses: edad },
      esquema,
      resumen: {
        exigibles: exigibles.length,
        aplicadas: exigibles.filter((d) => d.estado === "Aplicada").length,
        corresponden: contar("Corresponde"),
        atrasadas: contar("Atrasada"),
      },
      dosis,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error");
  }
};

// Marca una dosis como aplicada.
// fecha_aplicacion puede omitirse ("aplicada, fecha desconocida").
// aplicada_externamente = true: se puso en otro lugar; solo se guarda la
// observación (opcional) y fecha/lote/lugar quedan en NULL.
export const createVaccineApplication = async (req, res) => {
  try {
    const id_paciente = toNull(req.body.id_paciente);
    const id_dosis = toNull(req.body.id_dosis);
    const aplicada_externamente = req.body.aplicada_externamente === true;
    const fecha_aplicacion = aplicada_externamente ? null : toNull(req.body.fecha_aplicacion);
    const lote = aplicada_externamente ? null : toNull(req.body.lote);
    const lugar = aplicada_externamente ? null : toNull(req.body.lugar);
    const observacion = toNull(req.body.observacion);
    const id_consulta = toNull(req.body.id_consulta);

    if (!id_paciente || !id_dosis) {
      return res.status(400).json("El paciente y la dosis son obligatorios");
    }

    // Valida la fecha en SQL contra la columna DATE: así no influye la zona horaria
    // de Node ni el formato en que mysql2 serializa las fechas.
    const [[paciente]] = await pool.query(
      `SELECT
        CAST(? AS DATE) > CURDATE() AS futura,
        CAST(? AS DATE) < fecha_nacimiento AS antes_de_nacer
      FROM pacientes WHERE id_paciente = ?`,
      [fecha_aplicacion, fecha_aplicacion, id_paciente],
    );
    if (!paciente) {
      return res.status(404).json({ message: "Paciente no encontrado" });
    }

    if (fecha_aplicacion) {
      const check = paciente;
      if (check.futura === null) {
        return res.status(400).json("La fecha de aplicación no es válida");
      }
      if (check.futura) {
        return res.status(400).json("La fecha de aplicación no puede ser futura");
      }
      if (check.antes_de_nacer) {
        return res
          .status(400)
          .json("La fecha de aplicación no puede ser anterior al nacimiento");
      }
    }

    const [result] = await pool.query(
      `INSERT INTO vacunas_aplicadas
        (id_paciente, id_dosis, aplicada_externamente, fecha_aplicacion, lote, lugar, observacion, id_consulta)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_paciente, id_dosis, aplicada_externamente, fecha_aplicacion, lote, lugar, observacion, id_consulta],
    );

    const [[row]] = await pool.query(
      "SELECT * FROM vacunas_aplicadas WHERE id_aplicacion = ?",
      [result.insertId],
    );
    res.status(201).send(row);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json("Esta dosis ya está registrada para el paciente");
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json("La dosis o la consulta no existe");
    }
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Desmarca una dosis (borra su registro de aplicación)
export const deleteVaccineApplication = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ message: "Registro de vacuna no encontrado" });
    }
    const [result] = await pool.query(
      "DELETE FROM vacunas_aplicadas WHERE id_aplicacion = ?",
      [id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Registro de vacuna no encontrado" });
    }
    res.sendStatus(204);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};
