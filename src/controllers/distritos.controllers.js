import { pool } from "../db.js";

export const getDistritos = async (req, res) => {
  try {
    const { id_municipio } = req.query;
    // Si no viene el parámetro, devolver arreglo vacío
    if (!id_municipio) {
      return res.json([]);
    }
    const [rows] = await pool.query("SELECT * FROM distritos WHERE municipio = ?", [id_municipio]);
    res.json(rows);
  } catch (error) {
    return res.status(500).json("Ha opcurrido un error");
  }
};
