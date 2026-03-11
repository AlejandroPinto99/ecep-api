import { pool } from "../db.js";

export const getPerinatalParameters = async (req, res) => {
  try {
    // Si no viene el parámetro, devolver arreglo vacío
    if (!id_departamento) {
      return res.json([]);
    }

    const [rows] = await pool.query(
      "SELECT * FROM antecedentes_perinatales"
    );

    res.json(rows);
  } catch (error) {
    return res.status(500).json("Ha opcurrido un error");
  }
};
