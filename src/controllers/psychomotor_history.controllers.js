import { pool } from "../db.js";

export const getPsychomotorParameters = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM parametros_psicomotores"
    );

    res.json(rows);
  } catch (error) {
    return res.status(500).json("Ha opcurrido un error");
  }
};
