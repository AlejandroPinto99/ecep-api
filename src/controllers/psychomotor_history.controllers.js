import { pool } from "../db.js";

// Crea o actualiza el historial psicomotor de un paciente.
// antecedentes_nacimiento es una fila por paciente compartida con el historial
// perinatal, por lo que se usa upsert y solo se tocan las columnas psicomotoras.
export const createPsychomotorHistory = async (req, res) => {
  try {
    const {
      patient_id,
      edad_se_sento_meses,
      edad_se_paro_meses,
      edad_camino_meses,
      edad_primer_diente_meses,
      observacion_desarrollo,
    } = req.body;

    await pool.query(
      `INSERT INTO antecedentes_nacimiento (
        id_paciente,
        edad_se_sento_meses,
        edad_se_paro_meses,
        edad_camino_meses,
        edad_primer_diente_meses,
        observacion_desarrollo
      ) VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        edad_se_sento_meses = VALUES(edad_se_sento_meses),
        edad_se_paro_meses = VALUES(edad_se_paro_meses),
        edad_camino_meses = VALUES(edad_camino_meses),
        edad_primer_diente_meses = VALUES(edad_primer_diente_meses),
        observacion_desarrollo = VALUES(observacion_desarrollo);`,
      [
        patient_id,
        edad_se_sento_meses,
        edad_se_paro_meses,
        edad_camino_meses,
        edad_primer_diente_meses,
        observacion_desarrollo,
      ],
    );

    res.send({
      patient_id,
      edad_se_sento_meses,
      edad_se_paro_meses,
      edad_camino_meses,
      edad_primer_diente_meses,
      observacion_desarrollo,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Actualiza el historial psicomotor de un paciente
export const updatePsychomotorHistory = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const {
      edad_se_sento_meses,
      edad_se_paro_meses,
      edad_camino_meses,
      edad_primer_diente_meses,
      observacion_desarrollo,
    } = req.body.data.psychomotorData;

    const [result] = await pool.query(
      `UPDATE antecedentes_nacimiento SET
        edad_se_sento_meses = IFNULL(?, edad_se_sento_meses),
        edad_se_paro_meses = IFNULL(?, edad_se_paro_meses),
        edad_camino_meses = IFNULL(?, edad_camino_meses),
        edad_primer_diente_meses = IFNULL(?, edad_primer_diente_meses),
        observacion_desarrollo = IFNULL(?, observacion_desarrollo)
      WHERE id_paciente = ?`,
      [
        edad_se_sento_meses,
        edad_se_paro_meses,
        edad_camino_meses,
        edad_primer_diente_meses,
        observacion_desarrollo,
        patient_id,
      ],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "No hay antecedentes de nacimiento para este paciente",
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM antecedentes_nacimiento WHERE id_paciente = ?",
      [patient_id],
    );

    res.send(rows[0]);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Obtiene el historial psicomotor de un paciente por su ID
export const getPsychomotorHistoryByPatientId = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const [rows] = await pool.query(
      `SELECT
        id_paciente,
        edad_se_sento_meses,
        edad_se_paro_meses,
        edad_camino_meses,
        edad_primer_diente_meses,
        observacion_desarrollo,
        fecha_actualizacion
      FROM antecedentes_nacimiento
      WHERE id_paciente = ?`,
      [patient_id],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "No hay antecedentes de nacimiento para este paciente",
      });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Ha ocurrido un error",
    });
  }
};

// Borra el historial psicomotor de un paciente.
// Solo limpia las columnas psicomotoras (no borra la fila) porque esa misma
// fila también guarda el historial perinatal del paciente.
export const deletePsychomotorHistory = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const [result] = await pool.query(
      `UPDATE antecedentes_nacimiento SET
        edad_se_sento_meses = NULL,
        edad_se_paro_meses = NULL,
        edad_camino_meses = NULL,
        edad_primer_diente_meses = NULL,
        observacion_desarrollo = NULL
      WHERE id_paciente = ?`,
      [patient_id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "No hay antecedentes de nacimiento para este paciente",
      });
    }

    res.sendStatus(204);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};
