import { pool } from "../db.js";

// Catálogo de enfermedades/antecedentes disponibles para registrar
export const getDiseaseParameters = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, titulo, codigo_cie10
       FROM parametros_historial_enfermedades
       WHERE activo = 1
       ORDER BY orden_pantalla`,
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Obtiene el historial de enfermedades de un paciente
export const getDiseaseHistoryByPatientId = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const [rows] = await pool.query(
      `SELECT
        h.id_historial,
        p.titulo AS enfermedad,
        h.estado,
        h.fecha_diagnostico,
        h.observacion
      FROM historial_enfermedades h
      JOIN parametros_historial_enfermedades p ON h.id_enfermedad = p.id
      WHERE h.id_paciente = ?
      ORDER BY h.fecha_diagnostico DESC`,
      [patient_id],
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error");
  }
};

// Registra una enfermedad del historial de un paciente.
// fecha_registro la pone la base automáticamente (DEFAULT CURRENT_TIMESTAMP).
export const createDiseaseHistory = async (req, res) => {
  try {
    const { id_paciente, id_enfermedad, fecha_diagnostico, observacion } =
      req.body;

    const [rows] = await pool.query(
      `INSERT INTO historial_enfermedades (
        id_paciente,
        id_enfermedad,
        fecha_diagnostico,
        observacion
      ) VALUES (?, ?, ?, ?)`,
      [id_paciente, id_enfermedad, fecha_diagnostico, observacion],
    );

    res.send({
      id_historial: rows.insertId,
      id_paciente,
      id_enfermedad,
      fecha_diagnostico,
      observacion,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json("Esta enfermedad ya está registrada para este paciente");
    }
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};
