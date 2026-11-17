import { pool } from "../db.js";

// Crea o actualiza el historial perinatal de un paciente.
// antecedentes_nacimiento es una fila por paciente compartida con el historial
// psicomotor, por lo que se usa upsert y solo se tocan las columnas perinatales.
export const createPerinatalHistory = async (req, res) => {
  try {
    const {
      patient_id,
      termino,
      semanas_gestacion,
      tipo_parto,
      peso_nacer_lb,
      talla_nacer_cm,
      tipo_sangre,
      factor_rh,
      condicion_al_nacer,
      condicion_primera_semana,
      alimentacion,
    } = req.body;

    await pool.query(
      `INSERT INTO antecedentes_nacimiento (
        id_paciente,
        termino,
        semanas_gestacion,
        tipo_parto,
        peso_nacer_lb,
        talla_nacer_cm,
        tipo_sangre,
        factor_rh,
        condicion_al_nacer,
        condicion_primera_semana,
        alimentacion
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        termino = VALUES(termino),
        semanas_gestacion = VALUES(semanas_gestacion),
        tipo_parto = VALUES(tipo_parto),
        peso_nacer_lb = VALUES(peso_nacer_lb),
        talla_nacer_cm = VALUES(talla_nacer_cm),
        tipo_sangre = VALUES(tipo_sangre),
        factor_rh = VALUES(factor_rh),
        condicion_al_nacer = VALUES(condicion_al_nacer),
        condicion_primera_semana = VALUES(condicion_primera_semana),
        alimentacion = VALUES(alimentacion);`,
      [
        patient_id,
        termino,
        semanas_gestacion,
        tipo_parto,
        peso_nacer_lb,
        talla_nacer_cm,
        tipo_sangre,
        factor_rh,
        condicion_al_nacer,
        condicion_primera_semana,
        alimentacion,
      ],
    );

    res.send({
      patient_id,
      termino,
      semanas_gestacion,
      tipo_parto,
      peso_nacer_lb,
      talla_nacer_cm,
      tipo_sangre,
      factor_rh,
      condicion_al_nacer,
      condicion_primera_semana,
      alimentacion,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Actualiza el historial perinatal de un paciente
export const updatePerinatalHistory = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const {
      termino,
      semanas_gestacion,
      tipo_parto,
      peso_nacer_lb,
      talla_nacer_cm,
      tipo_sangre,
      factor_rh,
      condicion_al_nacer,
      condicion_primera_semana,
      alimentacion,
    } = req.body.data.perinatalData;

    const [result] = await pool.query(
      `UPDATE antecedentes_nacimiento SET
        termino = IFNULL(?, termino),
        semanas_gestacion = IFNULL(?, semanas_gestacion),
        tipo_parto = IFNULL(?, tipo_parto),
        peso_nacer_lb = IFNULL(?, peso_nacer_lb),
        talla_nacer_cm = IFNULL(?, talla_nacer_cm),
        tipo_sangre = IFNULL(?, tipo_sangre),
        factor_rh = IFNULL(?, factor_rh),
        condicion_al_nacer = IFNULL(?, condicion_al_nacer),
        condicion_primera_semana = IFNULL(?, condicion_primera_semana),
        alimentacion = IFNULL(?, alimentacion)
      WHERE id_paciente = ?`,
      [
        termino,
        semanas_gestacion,
        tipo_parto,
        peso_nacer_lb,
        talla_nacer_cm,
        tipo_sangre,
        factor_rh,
        condicion_al_nacer,
        condicion_primera_semana,
        alimentacion,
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

// Obtiene el historial perinatal de un paciente por su ID
export const getPerinatalHistoryByPatientId = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const [rows] = await pool.query(
      `SELECT
        id_paciente,
        termino,
        semanas_gestacion,
        tipo_parto,
        peso_nacer_lb,
        talla_nacer_cm,
        tipo_sangre,
        factor_rh,
        condicion_al_nacer,
        condicion_primera_semana,
        alimentacion,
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

// Borra el historial perinatal de un paciente.
// Solo limpia las columnas perinatales (no borra la fila) porque esa misma
// fila también guarda el historial psicomotor del paciente.
export const deletePerinatalHistory = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const [result] = await pool.query(
      `UPDATE antecedentes_nacimiento SET
        termino = NULL,
        semanas_gestacion = NULL,
        tipo_parto = NULL,
        peso_nacer_lb = NULL,
        talla_nacer_cm = NULL,
        tipo_sangre = NULL,
        factor_rh = NULL,
        condicion_al_nacer = NULL,
        condicion_primera_semana = NULL,
        alimentacion = NULL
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
