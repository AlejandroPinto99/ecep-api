import { pool } from "../db.js";

export const getMunicipios = async (req, res) => {
  try {
    const { id_departamento } = req.query;
    // Si no viene el parámetro, devolver arreglo vacío
    if (!id_departamento) {
      return res.json([]);
    }

    const [rows] = await pool.query(
      "SELECT * FROM municipios WHERE id_departamento = ?",
      [id_departamento],
    );

    res.json(rows);
  } catch (error) {
    return res.status(500).json("Ha opcurrido un error");
  }
};
