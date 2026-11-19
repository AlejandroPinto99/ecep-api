import { pool } from "../db.js";

// "" / undefined -> null: lo que no se capturó se guarda como NULL
const toNull = (value) =>
  value === undefined || value === null || (typeof value === "string" && value.trim() === "")
    ? null
    : value;

const toNumber = (value) => (value === null ? null : Number(value));

// El formulario manda solo el día (YYYY-MM-DD). En ese caso se completa la hora
// en SQL para no dejar todas las consultas a las 00:00: al crear, la hora actual;
// al editar, la hora que ya tenía la consulta.
// Frecuencia respiratoria: entero >= 0 o vacío (no se tomó)
const errorFrecuenciaRespiratoria = (value) =>
  value === null || /^\d+$/.test(String(value))
    ? null
    : "La frecuencia respiratoria debe ser un número entero no negativo";

const esSoloFecha = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || "");

// Columnas planas de la tabla consultas a partir del payload agrupado en secciones
const mapConsultaBody = (body = {}) => {
  const datos = body.datos_consulta || {};
  const examen = body.examen_fisico || {};
  const resultados = body.resultados || {};

  return {
    fecha_consulta: toNull(datos.fecha_consulta),
    motivo_consulta: toNull(datos.motivo_consulta),
    signos_sintomas: toNull(datos.signos_sintomas),
    peso_lb: toNull(examen.peso_lb),
    talla_cm: toNull(examen.talla_cm),
    circunferencia_cefalica_cm: toNull(examen.circunferencia_cefalica_cm),
    temperatura_c: toNull(examen.temperatura_c),
    frecuencia_cardiaca: toNull(examen.frecuencia_cardiaca),
    frecuencia_respiratoria: toNull(examen.frecuencia_respiratoria),
    diagnostico: toNull(resultados.diagnostico),
    tratamiento: toNull(resultados.tratamiento),
    // Solo se guardan las revisiones que traen observación
    revisiones: (examen.revisiones || [])
      .map((r) => ({
        id_revision_fisica: toNull(r.id_revision_fisica),
        observacion: toNull(r.observacion),
      }))
      .filter((r) => r.id_revision_fisica !== null && r.observacion !== null),
    // Exámenes de laboratorio: el tipo es obligatorio, la observación no
    examenes_laboratorio: (body.examenes_laboratorio || [])
      .map((e) => ({
        id_examen_laboratorio: toNull(e.id_examen_laboratorio),
        observacion: toNull(e.observacion),
      }))
      .filter((e) => e.id_examen_laboratorio !== null),
  };
};

// Fila plana de la base -> respuesta agrupada por secciones
const shapeConsulta = (row, revisiones = [], examenes_laboratorio = []) => ({
  id_consulta: row.id_consulta,
  id_paciente: row.id_paciente,
  nombre_paciente: row.nombre_paciente,
  sexo_paciente: row.sexo_paciente,
  fecha_nacimiento_paciente: row.fecha_nacimiento_paciente,
  datos_consulta: {
    fecha_consulta: row.fecha_consulta,
    motivo_consulta: row.motivo_consulta,
    signos_sintomas: row.signos_sintomas,
  },
  examen_fisico: {
    // mysql2 devuelve DECIMAL como string ("24.50")
    peso_lb: toNumber(row.peso_lb),
    talla_cm: toNumber(row.talla_cm),
    circunferencia_cefalica_cm: toNumber(row.circunferencia_cefalica_cm),
    temperatura_c: toNumber(row.temperatura_c),
    frecuencia_cardiaca: row.frecuencia_cardiaca,
    frecuencia_respiratoria: row.frecuencia_respiratoria,
    edad_meses: row.edad_meses,
    revisiones,
  },
  examenes_laboratorio,
  resultados: {
    diagnostico: row.diagnostico,
    tratamiento: row.tratamiento,
  },
  fecha_creacion: row.fecha_creacion,
  fecha_actualizacion: row.fecha_actualizacion,
});

const insertRevisiones = (conn, id_consulta, revisiones) => {
  if (revisiones.length === 0) return;
  return conn.query(
    `INSERT INTO revisiones_consulta (id_consulta, id_revision_fisica, observacion) VALUES ?`,
    [revisiones.map((r) => [id_consulta, r.id_revision_fisica, r.observacion])],
  );
};

const insertExamenesLaboratorio = (conn, id_consulta, examenes) => {
  if (examenes.length === 0) return;
  return conn.query(
    `INSERT INTO examenes_laboratorio_consulta (id_consulta, id_examen_laboratorio, observacion) VALUES ?`,
    [examenes.map((e) => [id_consulta, e.id_examen_laboratorio, e.observacion])],
  );
};

const findConsulta = async (id_consulta) => {
  const [[row]] = await pool.query(
    `SELECT
      c.*,
      CONCAT_WS(' ', NULLIF(p.primer_nombre, ''), NULLIF(p.segundo_nombre, ''),
                NULLIF(p.tercer_nombre, ''), NULLIF(p.primer_apellido, ''),
                NULLIF(p.segundo_apellido, '')) AS nombre_paciente,
      p.sexo AS sexo_paciente,
      p.fecha_nacimiento AS fecha_nacimiento_paciente
    FROM consultas c
    JOIN pacientes p ON c.id_paciente = p.id_paciente
    WHERE c.id_consulta = ?`,
    [id_consulta],
  );
  if (!row) return null;

  const [revisiones] = await pool.query(
    `SELECT
      rc.id_revision_fisica,
      p.titulo,
      rc.observacion
    FROM revisiones_consulta rc
    JOIN parametros_revision_fisica p ON rc.id_revision_fisica = p.id
    WHERE rc.id_consulta = ?
    ORDER BY p.orden_pantalla`,
    [id_consulta],
  );

  const [examenes] = await pool.query(
    `SELECT
      e.id_examen_consulta,
      e.id_examen_laboratorio,
      p.titulo,
      e.observacion
    FROM examenes_laboratorio_consulta e
    JOIN parametros_examen_laboratorio p ON e.id_examen_laboratorio = p.id
    WHERE e.id_consulta = ?
    ORDER BY e.id_examen_consulta`,
    [id_consulta],
  );

  return shapeConsulta(row, revisiones, examenes);
};

// Errores de datos que vienen del cliente (no son un 500)
const handleClientError = (error, res) => {
  if (error.code === "ER_DUP_ENTRY") {
    res.status(409).json("Una misma revisión no puede repetirse en la consulta");
    return true;
  }
  if (error.code === "ER_NO_REFERENCED_ROW_2") {
    res
      .status(400)
      .json("Alguna revisión o examen de laboratorio no existe en el catálogo");
    return true;
  }
  // 3819 = ER_CHECK_CONSTRAINT_VIOLATED (mysql2 no siempre trae el code)
  if (error.errno === 3819) {
    res.status(400).json("Alguno de los valores del examen físico no es válido");
    return true;
  }
  return false;
};

// Catálogo de tipos de examen de laboratorio
export const getLabExamParameters = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, titulo
       FROM parametros_examen_laboratorio
       WHERE activo = 1
       ORDER BY orden_pantalla`,
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Catálogo de aspectos que se pueden revisar en el examen físico
export const getRevisionParameters = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, titulo
       FROM parametros_revision_fisica
       WHERE activo = 1
       ORDER BY orden_pantalla`,
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Lista paginada de todas las consultas con el nombre del paciente (más reciente primero).
// `search` filtra por nombre completo del paciente o por motivo de la consulta.
export const getConsultas = async (req, res) => {
  try {
    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const pattern = `%${search.trim().replace(/\s+/g, "%")}%`;

    const nombreCompleto = `CONCAT_WS(' ',
      NULLIF(p.primer_nombre, ''),
      NULLIF(p.segundo_nombre, ''),
      NULLIF(p.tercer_nombre, ''),
      NULLIF(p.primer_apellido, ''),
      NULLIF(p.segundo_apellido, '')
    )`;

    const baseQuery = `
      FROM consultas c
      JOIN pacientes p ON c.id_paciente = p.id_paciente
      WHERE LOWER(${nombreCompleto}) LIKE LOWER(?)
         OR LOWER(c.motivo_consulta) LIKE LOWER(?)
    `;

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total ${baseQuery}`,
      [pattern, pattern],
    );

    const [rows] = await pool.query(
      `SELECT
        c.id_consulta,
        c.id_paciente,
        ${nombreCompleto} AS nombre_paciente,
        c.fecha_consulta,
        c.motivo_consulta
      ${baseQuery}
      ORDER BY c.fecha_consulta DESC, c.id_consulta DESC
      LIMIT ? OFFSET ?`,
      [pattern, pattern, limit, offset],
    );

    res.json({
      data: rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error");
  }
};

// Lista paginada de consultas de un paciente (más reciente primero).
// Resumen sin revisiones; el detalle completo está en GET /consultas/:id
export const getConsultasByPatientId = async (req, res) => {
  try {
    const { patient_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [[{ total }]] = await pool.query(
      "SELECT COUNT(*) AS total FROM consultas WHERE id_paciente = ?",
      [patient_id],
    );

    const [rows] = await pool.query(
      `SELECT
        id_consulta,
        id_paciente,
        fecha_consulta,
        motivo_consulta,
        diagnostico,
        edad_meses
      FROM consultas
      WHERE id_paciente = ?
      ORDER BY fecha_consulta DESC, id_consulta DESC
      LIMIT ? OFFSET ?`,
      [patient_id, limit, offset],
    );

    res.json({
      data: rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error");
  }
};

// Detalle completo de una consulta con sus revisiones
export const getConsultaById = async (req, res) => {
  try {
    const consulta = await findConsulta(req.params.id);
    if (!consulta) {
      return res.status(404).json({ message: "Consulta no encontrada" });
    }
    res.json(consulta);
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error");
  }
};

// Crea una consulta con su examen físico y revisiones en una sola transacción.
// Si no se manda fecha_consulta se usa la actual (solo el día: con la hora actual). edad_meses NO se recibe:
// siempre se calcula con la fecha de nacimiento del paciente y la de la consulta.
export const createConsulta = async (req, res) => {
  const { id_paciente } = req.body;
  const c = mapConsultaBody(req.body);

  if (!id_paciente || !c.motivo_consulta) {
    return res
      .status(400)
      .json("El paciente y el motivo de la consulta son obligatorios");
  }
  const errorFr = errorFrecuenciaRespiratoria(c.frecuencia_respiratoria);
  if (errorFr) return res.status(400).json(errorFr);

  const fechaSql = esSoloFecha(c.fecha_consulta)
    ? "TIMESTAMP(?, CURTIME())"
    : "COALESCE(?, NOW())";

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // INSERT ... SELECT: valida que el paciente exista y calcula la edad en meses
    const [result] = await conn.query(
      `INSERT INTO consultas (
        id_paciente,
        fecha_consulta,
        motivo_consulta,
        signos_sintomas,
        peso_lb,
        talla_cm,
        circunferencia_cefalica_cm,
        temperatura_c,
        frecuencia_cardiaca,
        frecuencia_respiratoria,
        edad_meses,
        diagnostico,
        tratamiento
      )
      SELECT
        p.id_paciente,
        ${fechaSql},
        ?, ?, ?, ?, ?, ?, ?, ?,
        TIMESTAMPDIFF(MONTH, p.fecha_nacimiento, ${fechaSql}),
        ?, ?
      FROM pacientes p
      WHERE p.id_paciente = ?`,
      [
        c.fecha_consulta,
        c.motivo_consulta,
        c.signos_sintomas,
        c.peso_lb,
        c.talla_cm,
        c.circunferencia_cefalica_cm,
        c.temperatura_c,
        c.frecuencia_cardiaca,
        c.frecuencia_respiratoria,
        c.fecha_consulta,
        c.diagnostico,
        c.tratamiento,
        id_paciente,
      ],
    );

    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Paciente no encontrado" });
    }

    await insertRevisiones(conn, result.insertId, c.revisiones);
    await insertExamenesLaboratorio(conn, result.insertId, c.examenes_laboratorio);
    await conn.commit();

    res.status(201).send(await findConsulta(result.insertId));
  } catch (error) {
    await conn.rollback();
    if (handleClientError(error, res)) return;
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  } finally {
    conn.release();
  }
};

// Actualiza una consulta. A diferencia de pacientes, aquí el formulario manda la
// consulta completa y se reemplaza tal cual: así se puede borrar una medida o una
// revisión capturada por error (con IFNULL no se podría volver a NULL).
// Las revisiones y los exámenes de laboratorio se reemplazan por completo con los
// que vengan en el payload.
export const updateConsulta = async (req, res) => {
  const { id } = req.params;
  const c = mapConsultaBody(req.body);

  if (!c.motivo_consulta) {
    return res.status(400).json("El motivo de la consulta es obligatorio");
  }
  const errorFr = errorFrecuenciaRespiratoria(c.frecuencia_respiratoria);
  if (errorFr) return res.status(400).json(errorFr);

  const fechaSql = esSoloFecha(c.fecha_consulta)
    ? "TIMESTAMP(?, TIME(fecha_consulta))"
    : "IFNULL(?, fecha_consulta)";

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `UPDATE consultas SET
        fecha_consulta = ${fechaSql},
        motivo_consulta = ?,
        signos_sintomas = ?,
        peso_lb = ?,
        talla_cm = ?,
        circunferencia_cefalica_cm = ?,
        temperatura_c = ?,
        frecuencia_cardiaca = ?,
        frecuencia_respiratoria = ?,
        -- Se recalcula con la fecha de consulta ya actualizada (MySQL asigna en orden)
        edad_meses = (
          SELECT TIMESTAMPDIFF(MONTH, p.fecha_nacimiento, fecha_consulta)
          FROM pacientes p
          WHERE p.id_paciente = consultas.id_paciente
        ),
        diagnostico = ?,
        tratamiento = ?
      WHERE id_consulta = ?`,
      [
        c.fecha_consulta,
        c.motivo_consulta,
        c.signos_sintomas,
        c.peso_lb,
        c.talla_cm,
        c.circunferencia_cefalica_cm,
        c.temperatura_c,
        c.frecuencia_cardiaca,
        c.frecuencia_respiratoria,
        c.diagnostico,
        c.tratamiento,
        id,
      ],
    );

    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Consulta no encontrada" });
    }

    await conn.query("DELETE FROM revisiones_consulta WHERE id_consulta = ?", [id]);
    await insertRevisiones(conn, id, c.revisiones);
    await conn.query("DELETE FROM examenes_laboratorio_consulta WHERE id_consulta = ?", [id]);
    await insertExamenesLaboratorio(conn, id, c.examenes_laboratorio);
    await conn.commit();

    res.send(await findConsulta(id));
  } catch (error) {
    await conn.rollback();
    if (handleClientError(error, res)) return;
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  } finally {
    conn.release();
  }
};

// Elimina una consulta (sus revisiones se borran en cascada)
export const deleteConsulta = async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM consultas WHERE id_consulta = ?",
      [req.params.id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Consulta no encontrada" });
    }

    res.sendStatus(204);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};
