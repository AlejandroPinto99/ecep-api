import { pool } from "../db.js";

const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// "Hoy" en hora local del servidor como YYYY-MM-DD (fallback si el cliente no manda fecha)
const hoyLocal = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
};

// Resumen del dashboard para la fecha de referencia:
//  - pacientes_nuevos_mes: pacientes registrados en el mes (pacientes.fecha_creacion)
//  - consultas_mes: total de consultas realizadas en el mes
//  - pacientes_hoy: pacientes distintos atendidos (con al menos una consulta) en el día
// El cliente manda ?fecha=YYYY-MM-DD con SU fecha local, para no depender de la
// zona horaria configurada en MySQL.
export const getDashboardSummary = async (req, res) => {
  try {
    const fecha = FECHA_REGEX.test(req.query.fecha || "")
      ? req.query.fecha
      : hoyLocal();
    const inicioMes = `${fecha.slice(0, 8)}01`;

    // Rangos semiabiertos [inicio, fin) para aprovechar el índice sobre fecha_consulta
    const [[[consultas]], [[nuevos]]] = await Promise.all([
      pool.query(
        `SELECT
            COUNT(*) AS consultas_mes,
            COUNT(DISTINCT CASE
              WHEN fecha_consulta >= ? AND fecha_consulta < DATE_ADD(?, INTERVAL 1 DAY)
              THEN id_paciente END) AS pacientes_hoy
          FROM consultas
          WHERE fecha_consulta >= ? AND fecha_consulta < DATE_ADD(?, INTERVAL 1 MONTH)`,
        [fecha, fecha, inicioMes, inicioMes],
      ),
      pool.query(
        `SELECT COUNT(*) AS pacientes_nuevos_mes
          FROM pacientes
          WHERE fecha_creacion >= ? AND fecha_creacion < DATE_ADD(?, INTERVAL 1 MONTH)`,
        [inicioMes, inicioMes],
      ),
    ]);

    res.json({
      fecha,
      pacientes_nuevos_mes: Number(nuevos.pacientes_nuevos_mes),
      consultas_mes: Number(consultas.consultas_mes),
      pacientes_hoy: Number(consultas.pacientes_hoy),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error al obtener el resumen del dashboard");
  }
};
