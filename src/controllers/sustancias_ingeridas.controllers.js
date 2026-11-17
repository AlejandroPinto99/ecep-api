import { pool } from "../db.js";

// Catálogo de sustancias disponibles para registrar
export const getSubstanceParameters = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id_sustancia, nombre FROM sustancias ORDER BY nombre`,
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Obtiene las sustancias ingeridas por la madre registradas para un paciente
export const getSubstanceHistoryByPatientId = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const [rows] = await pool.query(
      `SELECT
        s.nombre AS sustancia,
        sim.trimestre,
        sim.notas
      FROM sustancias_ingeridas_madre sim
      JOIN sustancias s ON sim.id_sustancia = s.id_sustancia
      WHERE sim.id_paciente = ?
      ORDER BY s.nombre`,
      [patient_id],
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error");
  }
};

// Registra una sustancia ingerida por la madre para un paciente
export const createSubstanceHistory = async (req, res) => {
  try {
    const { id_paciente, id_sustancia, trimestre, notas } = req.body;

    await pool.query(
      `INSERT INTO sustancias_ingeridas_madre (
        id_paciente,
        id_sustancia,
        trimestre,
        notas
      ) VALUES (?, ?, ?, ?)`,
      [id_paciente, id_sustancia, trimestre, notas],
    );

    res.send({ id_paciente, id_sustancia, trimestre, notas });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json("Esta sustancia ya está registrada para este paciente");
    }
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};
