import { pool } from "../db.js";
import {
  DIAS_POR_MES,
  puntajeZ,
  clasificar,
  construirCurvas,
} from "../lib/oms_crecimiento.js";

const LB_A_KG = 0.45359237;
const EDAD_MAX_DIAS = 1826; // 5 años: límite de los patrones OMS 2006
const FIN_LONGITUD_DIAS = 730; // hasta los 24 meses se mide acostado (longitud)

// Las tablas OMS no cambian: se cargan una vez y quedan en memoria (~10 mil filas).
// cache[sexo][indicador] = Map(x -> { l, m, s })
let cache = null;
const cargarTablas = async () => {
  if (cache) return cache;
  const [rows] = await pool.query(
    "SELECT indicador, sexo, x, l, m, s FROM oms_patrones_crecimiento",
  );
  const tablas = { M: {}, F: {} };
  for (const r of rows) {
    const porIndicador = (tablas[r.sexo][r.indicador] ??= new Map());
    porIndicador.set(Number(r.x), { l: Number(r.l), m: Number(r.m), s: Number(r.s) });
  }
  cache = tablas;
  return cache;
};

// Valores desde..hasta cada `paso`, incluyendo siempre el último
const rango = (desde, hasta, paso) => {
  const xs = [];
  for (let x = desde; x < hasta; x = Math.round((x + paso) * 10) / 10) xs.push(x);
  xs.push(hasta);
  return xs;
};

const redondear = (n, d) => (n === null ? null : Math.round(n * 10 ** d) / 10 ** d);

const graficoPorEdad = ({ id, titulo, ejeY, tabla, xs, valor, edadDias, ajustar, sinDato }) => {
  const lms = tabla.get(edadDias);
  const z = valor !== null && lms ? puntajeZ(lms, valor, ajustar) : null;
  return {
    id,
    titulo,
    eje_x: { etiqueta: "Edad (meses)", unidad: "meses" },
    eje_y: ejeY,
    curvas: construirCurvas(tabla, xs, (d) => d / DIAS_POR_MES),
    paciente:
      valor !== null ? { x: redondear(edadDias / DIAS_POR_MES, 3), y: redondear(valor, 2) } : null,
    z: redondear(z, 2),
    clasificacion: clasificar(id, z),
    mensaje: valor === null ? sinDato : null,
  };
};

// Curvas de crecimiento OMS de una consulta, con el punto del paciente.
export const getGrowthCurves = async (req, res) => {
  try {
    const [[c]] = await pool.query(
      `SELECT
        c.id_consulta,
        c.id_paciente,
        c.fecha_consulta,
        c.peso_lb,
        c.talla_cm,
        c.circunferencia_cefalica_cm,
        p.sexo,
        p.fecha_nacimiento,
        CONCAT_WS(' ', NULLIF(p.primer_nombre, ''), NULLIF(p.segundo_nombre, ''),
                  NULLIF(p.tercer_nombre, ''), NULLIF(p.primer_apellido, ''),
                  NULLIF(p.segundo_apellido, '')) AS nombre_paciente,
        DATEDIFF(DATE(c.fecha_consulta), p.fecha_nacimiento) AS edad_dias
      FROM consultas c
      JOIN pacientes p ON p.id_paciente = c.id_paciente
      WHERE c.id_consulta = ?`,
      [req.params.id],
    );
    if (!c) {
      return res.status(404).json({ message: "Consulta no encontrada" });
    }

    const edadDias = c.edad_dias;
    const pesoKg = c.peso_lb !== null ? Number(c.peso_lb) * LB_A_KG : null;
    const tallaCm = c.talla_cm !== null ? Number(c.talla_cm) : null;
    const pcCm =
      c.circunferencia_cefalica_cm !== null ? Number(c.circunferencia_cefalica_cm) : null;

    const base = {
      paciente: { id_paciente: c.id_paciente, nombre: c.nombre_paciente, sexo: c.sexo },
      consulta: {
        id_consulta: c.id_consulta,
        fecha_consulta: c.fecha_consulta,
        edad_dias: edadDias,
        edad_meses: redondear(edadDias / DIAS_POR_MES, 1),
        peso_lb: c.peso_lb !== null ? Number(c.peso_lb) : null,
        peso_kg: redondear(pesoKg, 2),
        talla_cm: tallaCm,
        circunferencia_cefalica_cm: pcCm,
      },
      fuente: "Patrones de Crecimiento Infantil de la OMS (2006), adoptados por la OPS",
    };

    if (edadDias < 0 || edadDias > EDAD_MAX_DIAS) {
      return res.json({
        ...base,
        aplica: false,
        motivo:
          edadDias < 0
            ? "La fecha de la consulta es anterior a la fecha de nacimiento."
            : "Los patrones de crecimiento OMS cubren de 0 a 5 años. El paciente tenía más de 5 años en esta consulta.",
        graficos: [],
      });
    }

    const tablas = (await cargarTablas())[c.sexo];
    const menorDe2 = edadDias <= FIN_LONGITUD_DIAS;

    // Ventana del gráfico como en las cartillas OMS: 0–2 años o 2–5 años
    const xsEdad = menorDe2
      ? rango(0, FIN_LONGITUD_DIAS, 7)
      : rango(FIN_LONGITUD_DIAS + 1, EDAD_MAX_DIAS, 14);
    const nombreTalla = menorDe2 ? "Longitud" : "Talla";

    // Peso para la longitud (< 2 años, 45–110 cm) o para la talla (2–5 años, 65–120 cm)
    const pesoTalla = menorDe2
      ? { tabla: tablas.peso_longitud, desde: 45, hasta: 110 }
      : { tabla: tablas.peso_talla, desde: 65, hasta: 120 };
    const tallaTabla = tallaCm !== null ? Math.round(tallaCm * 10) / 10 : null;
    const lmsPT = tallaTabla !== null ? pesoTalla.tabla.get(tallaTabla) : null;
    const zPT = pesoKg !== null && lmsPT ? puntajeZ(lmsPT, pesoKg, true) : null;

    let mensajePT = null;
    if (pesoKg === null || tallaCm === null) {
      mensajePT = "Se necesitan el peso y la talla de la consulta para ubicar al paciente.";
    } else if (!lmsPT) {
      mensajePT = `La ${nombreTalla.toLowerCase()} (${tallaCm} cm) está fuera del rango de la tabla OMS (${pesoTalla.desde}–${pesoTalla.hasta} cm).`;
    }

    res.json({
      ...base,
      aplica: true,
      rango: {
        etiqueta: menorDe2 ? "0 a 2 años" : "2 a 5 años",
        edad_desde_meses: menorDe2 ? 0 : 24,
        edad_hasta_meses: menorDe2 ? 24 : 60,
      },
      graficos: [
        graficoPorEdad({
          id: "peso_edad",
          titulo: "Peso para la edad",
          ejeY: { etiqueta: "Peso (kg)", unidad: "kg" },
          tabla: tablas.peso_edad,
          xs: xsEdad,
          valor: pesoKg,
          edadDias,
          ajustar: true,
          sinDato: "No se registró el peso en esta consulta.",
        }),
        graficoPorEdad({
          id: "talla_edad",
          titulo: `${nombreTalla} para la edad`,
          ejeY: { etiqueta: `${nombreTalla} (cm)`, unidad: "cm" },
          tabla: tablas.talla_edad,
          xs: xsEdad,
          valor: tallaCm,
          edadDias,
          ajustar: false,
          sinDato: "No se registró la talla en esta consulta.",
        }),
        {
          id: "peso_talla",
          titulo: `Peso para la ${nombreTalla.toLowerCase()}`,
          eje_x: { etiqueta: `${nombreTalla} (cm)`, unidad: "cm" },
          eje_y: { etiqueta: "Peso (kg)", unidad: "kg" },
          curvas: construirCurvas(pesoTalla.tabla, rango(pesoTalla.desde, pesoTalla.hasta, 0.5)),
          paciente:
            pesoKg !== null && lmsPT ? { x: tallaTabla, y: redondear(pesoKg, 2) } : null,
          z: redondear(zPT, 2),
          clasificacion: clasificar("peso_talla", zPT),
          mensaje: mensajePT,
        },
        // Solo si la tabla está cargada (bases sin el seed actualizado no la tienen)
        tablas.perimetro_cefalico_edad &&
          graficoPorEdad({
            id: "perimetro_cefalico_edad",
            titulo: "Perímetro cefálico para la edad",
            ejeY: { etiqueta: "Perímetro cefálico (cm)", unidad: "cm" },
            tabla: tablas.perimetro_cefalico_edad,
            xs: xsEdad,
            valor: pcCm,
            edadDias,
            ajustar: false, // L = 1 en toda la tabla: distribución normal, sin ajuste de colas
            sinDato: "No se registró la circunferencia cefálica en esta consulta.",
          }),
      ].filter(Boolean),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json("Ha ocurrido un error");
  }
};
