import { pool } from "../db.js";

// Campos opcionales de texto: cadena vacía o ausente se guarda como NULL
const opcional = (valor) => {
  if (valor === undefined || valor === null) return null;
  const limpio = String(valor).trim();
  return limpio === "" ? null : limpio;
};

//INVESTIGAR MANEJO DE ERROR CON "EXPRESS PROMISE ROUTER"

// Obtener todos los pacientes de la tabla de paciente.
export const getPatients = async (req, res) => {
  try {
    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const offset = (page - 1) * limit;

    const pattern = `%${search.trim().replace(/\s+/g, "%")}%`;

    const baseQuery = `
        FROM pacientes
        WHERE LOWER(CONCAT_WS(' ',
            primer_nombre,
            segundo_nombre,
            tercer_nombre,
            primer_apellido,
            segundo_apellido
        )) LIKE LOWER(?)
        `;

    // total de registros
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total ${baseQuery}`,
      [pattern],
    );

    // datos paginados (los registrados más recientemente primero)
    const [rows] = await pool.query(
      `SELECT * ${baseQuery} ORDER BY id_paciente DESC LIMIT ? OFFSET ?`,
      [
        pattern,
        limit,
        offset,
      ],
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

//Crear un nuevo paciente
export const createPatient = async (req, res) => {
  // los datos vienen en el body según el esquema de la tabla
  try {
    const {
      primer_nombre,
      segundo_nombre,
      tercer_nombre,
      primer_apellido,
      segundo_apellido,
      tercer_apellido,
      fecha_nacimiento,
      sexo,
      numero_contacto,
      distrito,
      direccion,
      hospital_nacimiento,
      nombres_padre,
      nombres_madre,
      correo_facturacion,
      dui_responsable,
    } = req.body;

    // La tabla no tiene tercer_apellido: se concatena con segundo_apellido
    const segundo_apellido_final =
      [segundo_apellido, tercer_apellido].filter(Boolean).join(" ") || null;

    // numero_expediente es NOT NULL/único y nadie lo captura en el formulario
    const numero_expediente = `EXP-${Date.now()}`;

    const [rows] = await pool.query(
      `INSERT INTO pacientes (
                numero_expediente,
                primer_nombre,
                segundo_nombre,
                tercer_nombre,
                primer_apellido,
                segundo_apellido,
                fecha_nacimiento,
                sexo,
                numero_contacto,
                id_distrito,
                direccion,
                id_hospital_nacimiento,
                nombres_padre,
                nombres_madre,
                correo_facturacion,
                dui_responsable
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        numero_expediente,
        primer_nombre,
        segundo_nombre,
        tercer_nombre,
        primer_apellido,
        segundo_apellido_final,
        fecha_nacimiento,
        sexo,
        numero_contacto,
        distrito,
        direccion,
        hospital_nacimiento,
        nombres_padre,
        nombres_madre,
        opcional(correo_facturacion),
        opcional(dui_responsable),
      ],
    );

    res.send({
      id: rows.insertId,
      numero_expediente,
      primer_nombre,
      primer_apellido,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json("Ha ocurrido un error");
  }
};

// Actualizar información de un paciente
export const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      primer_nombre,
      segundo_nombre,
      tercer_nombre,
      primer_apellido,
      segundo_apellido,
      tercer_apellido,
      fecha_nacimiento,
      sexo,
      numero_contacto,
      distrito,
      direccion,
      hospital_nacimiento,
      nombres_padre,
      nombres_madre,
      correo_facturacion,
      dui_responsable,
    } = req.body.data.patientData;

    // La tabla no tiene tercer_apellido: se concatena con segundo_apellido
    const segundo_apellido_final =
      [segundo_apellido, tercer_apellido].filter(Boolean).join(" ") || null;

    const [result] = await pool.query(
      "UPDATE pacientes SET primer_nombre = IFNULL(?, primer_nombre), segundo_nombre = IFNULL(?, segundo_nombre), tercer_nombre = IFNULL(?, tercer_nombre), primer_apellido = IFNULL(?, primer_apellido), segundo_apellido = IFNULL(?, segundo_apellido), fecha_nacimiento = IFNULL(?, fecha_nacimiento), sexo = IFNULL(?, sexo), numero_contacto = IFNULL(?, numero_contacto), id_distrito = IFNULL(?, id_distrito), direccion = IFNULL(?, direccion), id_hospital_nacimiento = IFNULL(?, id_hospital_nacimiento), nombres_padre = IFNULL(?, nombres_padre), nombres_madre = IFNULL(?, nombres_madre), correo_facturacion = IF(?, ?, correo_facturacion), dui_responsable = IF(?, ?, dui_responsable) WHERE id_paciente = ?",
      [
        primer_nombre,
        segundo_nombre,
        tercer_nombre,
        primer_apellido,
        segundo_apellido_final,
        fecha_nacimiento,
        sexo,
        numero_contacto,
        distrito,
        direccion,
        hospital_nacimiento,
        nombres_padre,
        nombres_madre,
        // Solo se tocan si vienen en el payload; así se pueden vaciar desde el
        // formulario sin afectar a quien no los envíe.
        correo_facturacion !== undefined,
        opcional(correo_facturacion),
        dui_responsable !== undefined,
        opcional(dui_responsable),
        id,
      ],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM pacientes WHERE pacientes.id_paciente = ?",
      [id],
    );

    res.send(rows);
  } catch (error) {
    console.log({ error });
    return res.status(500).json("Ha ocurrido un error");
  }
};

//Borrar un paciente
export const deletePatient = async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM paciente WHERE paciente.id_paciente = ?",
      [req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }
    res.sendStatus(204);
  } catch (error) {
    return res.status(500).json("Ha ocurrido un error");
  }
};

export const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      ` SELECT p.*,

      JSON_OBJECT(
      'id', h.id_hospital,
      'nombre', h.nombre,
      'sector', h.sector
      ) AS hospital_nacimiento,

      JSON_OBJECT(
      'id', m.id_municipio,
      'nombre', m.nombre
      ) AS municipio,

      JSON_OBJECT(
      'id', d.id_departamento,
      'nombre', d.nombre
      ) AS departamento,

      JSON_OBJECT(
      'id', di.id_distrito,
      'nombre', di.nombre
      ) AS distrito

      FROM pacientes p
      LEFT JOIN hospitales h ON p.id_hospital_nacimiento = h.id_hospital
      LEFT JOIN distritos di ON p.id_distrito = di.id_distrito
      LEFT JOIN municipios m ON di.id_municipio = m.id_municipio
      LEFT JOIN departamentos d ON m.id_departamento = d.id_departamento
      WHERE p.id_paciente = ?`,
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Paciente no encontrado",
      });
    }
    res.json({
      ...rows[0],
      fecha_nacimiento: rows[0].fecha_nacimiento.toISOString().split("T")[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Ha ocurrido un error",
    });
  };
};
