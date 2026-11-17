import { pool } from "../db.js";

export const getDistritos = async (req, res) => {
  try {
    const { id_municipio } = req.query;
    const baseQuery = `
      SELECT di.*, m.id_departamento AS departamento
      FROM distritos di
      JOIN municipios m ON di.id_municipio = m.id_municipio
    `;
    if (!id_municipio) {
      const [rows] = await pool.query(baseQuery);
      return res.json(rows);
    }
    const [rows] = await pool.query(`${baseQuery} WHERE di.id_municipio = ?`, [id_municipio]);
    res.json(rows);
  } catch (error) {
    return res.status(500).json("Ha opcurrido un error");
  }
};
