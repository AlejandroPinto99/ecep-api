// Cálculos de los Patrones de Crecimiento Infantil de la OMS (2006) a partir de
// los parámetros LMS (tabla oms_patrones_crecimiento). Módulo puro: sin base de
// datos, para poder probarlo contra los valores publicados por la OMS.
//
// Referencia de las fórmulas: WHO Child Growth Standards — Methods and development
// (2006), cap. 7 "Computation of centiles and z-scores".

export const DIAS_POR_MES = 30.4375;
export const LINEAS_Z = [-3, -2, 0, 2, 3];

// Valor de la curva para un puntaje z: X = M · (1 + L·S·z)^(1/L)
export const valorCurva = ({ l, m, s }, z) =>
  l === 0 ? m * Math.exp(s * z) : m * Math.pow(1 + l * s * z, 1 / l);

// Puntaje z de una medición.
// En los indicadores de peso (ajustarExtremos = true) la OMS no usa la fórmula
// LMS más allá de ±3 DE: la distancia se mide en unidades de la distancia entre
// las curvas de 2 y 3 DE, porque la cola de la distribución LMS se deforma.
export const puntajeZ = (lms, valor, ajustarExtremos) => {
  const { l, m, s } = lms;
  const z = l === 0 ? Math.log(valor / m) / s : (Math.pow(valor / m, l) - 1) / (l * s);
  if (!ajustarExtremos) return z;

  if (z > 3) {
    const sd3 = valorCurva(lms, 3);
    const sd23 = sd3 - valorCurva(lms, 2);
    return 3 + (valor - sd3) / sd23;
  }
  if (z < -3) {
    const sd3 = valorCurva(lms, -3);
    const sd23 = valorCurva(lms, -2) - sd3;
    return -3 + (valor - sd3) / sd23;
  }
  return z;
};

// Límites de valores biológicamente plausibles (WHO Anthro): fuera de ellos lo
// más probable es un error de medición o de captura.
const PLAUSIBLE = {
  peso_edad: [-6, 5],
  talla_edad: [-6, 6],
  peso_talla: [-5, 5],
  perimetro_cefalico_edad: [-5, 5],
};

// Clasificación según el curso de capacitación de la OMS "Evaluación del
// crecimiento del niño" (interpretación de indicadores).
// nivel: normal | alerta | serio | critico  (se pintan con los colores de estado)
export const clasificar = (indicador, z) => {
  if (z === null || Number.isNaN(z)) return null;
  const [min, max] = PLAUSIBLE[indicador];
  if (z < min || z > max) {
    return { texto: "Fuera de rango plausible: verifique la medición", nivel: "alerta" };
  }

  if (indicador === "peso_edad") {
    if (z < -3) return { texto: "Bajo peso severo", nivel: "critico" };
    if (z < -2) return { texto: "Bajo peso", nivel: "serio" };
    if (z > 2) return { texto: "Evaluar con peso para la talla", nivel: "alerta" };
    return { texto: "Peso adecuado para la edad", nivel: "normal" };
  }
  if (indicador === "talla_edad") {
    if (z < -3) return { texto: "Talla baja severa", nivel: "critico" };
    if (z < -2) return { texto: "Talla baja", nivel: "serio" };
    if (z > 3) return { texto: "Muy alto para la edad", nivel: "alerta" };
    return { texto: "Talla adecuada para la edad", nivel: "normal" };
  }
  // Perímetro cefálico: fuera de ±2 DE se considera micro/macrocefalia y se
  // refiere para evaluación (OMS/OPS, AIEPI); más allá de ±3 DE, severa.
  if (indicador === "perimetro_cefalico_edad") {
    if (z < -3) return { texto: "Microcefalia severa", nivel: "critico" };
    if (z < -2) return { texto: "Microcefalia", nivel: "serio" };
    if (z > 3) return { texto: "Macrocefalia severa", nivel: "critico" };
    if (z > 2) return { texto: "Macrocefalia", nivel: "serio" };
    return { texto: "Perímetro cefálico adecuado para la edad", nivel: "normal" };
  }
  // peso para la longitud / talla
  if (z < -3) return { texto: "Severamente emaciado", nivel: "critico" };
  if (z < -2) return { texto: "Emaciado", nivel: "serio" };
  if (z > 3) return { texto: "Obeso", nivel: "critico" };
  if (z > 2) return { texto: "Sobrepeso", nivel: "serio" };
  if (z > 1) return { texto: "Posible riesgo de sobrepeso", nivel: "alerta" };
  return { texto: "Peso adecuado para su estatura", nivel: "normal" };
};

const redondear = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

// Curvas de referencia (−3, −2, 0, +2, +3) muestreando la tabla en `xs`.
// `aX` convierte la x de la tabla (días o cm) a la x del gráfico (meses o cm).
export const construirCurvas = (tabla, xs, aX = (x) => x) =>
  LINEAS_Z.map((z) => ({
    z,
    puntos: xs
      .filter((x) => tabla.has(x))
      .map((x) => [redondear(aX(x), 3), redondear(valorCurva(tabla.get(x), z), 2)]),
  }));
