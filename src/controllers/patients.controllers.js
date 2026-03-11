import { pool } from "../db.js";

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
            segundo_apellido,
            tercer_apellido
        )) LIKE LOWER(?)
        `;

    // total de registros
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total ${baseQuery}`,
      [pattern],
    );

    // datos paginados
    const [rows] = await pool.query(`SELECT * ${baseQuery} LIMIT ? OFFSET ?`, [
      pattern,
      limit,
      offset,
    ]);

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
      departamento,
      municipio,
      distrito,
      direccion,
      hospital_nacimiento,
      nombres_padre,
      nombres_madre,
    } = req.body;

    // Generar fecha_creacion con la fecha actual
    const fecha_creacion = new Date().toISOString().split("T")[0];

    const [rows] = await pool.query(
      `INSERT INTO pacientes (
                primer_nombre,
                segundo_nombre,
                tercer_nombre,
                primer_apellido,
                segundo_apellido,
                tercer_apellido,
                fecha_nacimiento,
                sexo,
                numero_contacto,
                fecha_creacion,
                departamento,
                municipio,
                distrito,
                direccion,
                hospital_nacimiento,
                nombres_padre,
                nombres_madre
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        primer_nombre,
        segundo_nombre,
        tercer_nombre,
        primer_apellido,
        segundo_apellido,
        tercer_apellido,
        fecha_nacimiento,
        sexo,
        numero_contacto,
        fecha_creacion,
        departamento,
        municipio,
        distrito,
        direccion,
        hospital_nacimiento,
        nombres_padre,
        nombres_madre,
      ],
    );

    res.send({
      id: rows.insertId,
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
      departamento,
      municipio,
      distrito,
      direccion,
      hospital_nacimiento,
      nombres_padre,
      nombres_madre,
    } = req.body.data.patientData;
    const [result] = await pool.query(
      "UPDATE pacientes SET primer_nombre = IFNULL(?, primer_nombre), segundo_nombre = IFNULL(?, segundo_nombre), tercer_nombre = IFNULL(?, tercer_nombre), primer_apellido = IFNULL(?, primer_apellido), segundo_apellido = IFNULL(?, segundo_apellido), tercer_apellido = IFNULL(?, tercer_apellido), fecha_nacimiento = IFNULL(?, fecha_nacimiento), sexo = IFNULL(?, sexo), numero_contacto = IFNULL(?, numero_contacto), departamento = IFNULL(?, departamento), municipio = IFNULL(?, municipio), distrito = IFNULL(?, distrito), direccion = IFNULL(?, direccion), hospital_nacimiento = IFNULL(?, hospital_nacimiento), nombres_padre = IFNULL(?, nombres_padre), nombres_madre = IFNULL(?, nombres_madre) WHERE id_paciente = ?",
      [
        primer_nombre,
        segundo_nombre,
        tercer_nombre,
        primer_apellido,
        segundo_apellido,
        tercer_apellido,
        fecha_nacimiento,
        sexo,
        numero_contacto,
        departamento,
        municipio,
        distrito,
        direccion,
        hospital_nacimiento,
        nombres_padre,
        nombres_madre,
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
      LEFT JOIN hospitales h ON p.hospital_nacimiento = h.id_hospital
      LEFT JOIN municipios m ON p.municipio = m.id_municipio
      LEFT JOIN departamentos d ON m.departamento = d.id_departamento
      LEFT JOIN distritos di ON p.distrito = di.id_distrito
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
  }
  22;
};
