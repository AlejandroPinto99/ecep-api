import { pool } from "../db.js";

export const getDepartments = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM departamentos');
        res.json(rows);
    } catch (error) {
        return res.status(500).json('Ha opcurrido un error');
    }
}