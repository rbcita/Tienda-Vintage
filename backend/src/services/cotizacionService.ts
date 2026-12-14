/**
 * Servicio de cotización de dólar.
 *
 * Consume la API externa gratuita ExchangeRate-API (open.er-api.com),
 * que no requiere API key. Devuelve las cotizaciones de USD contra
 * ~160 monedas, entre ellas PYG (Guaraní paraguayo).
 * Docs: https://www.exchangerate-api.com/docs/free
 *
 * La API se actualiza una vez al día, así que guardamos el resultado
 * en memoria (caché simple) por 1 hora para no golpearla en cada
 * petición y para poder seguir funcionando (con datos algo más viejos)
 * si en algún momento no responde.
 */

const URL_API_COTIZACION = "https://open.er-api.com/v6/latest/USD";
const MONEDA_LOCAL = "PYG";
const DURACION_CACHE_MS = 60 * 60 * 1000; // 1 hora

interface CotizacionResultado {
  disponible: boolean;
  tasaUsd: number | null; // cuántos PYG equivalen a 1 USD
  moneda: string;
  actualizado: string | null; // fecha que informa la API externa
  error?: string;
}

interface CacheCotizacion {
  datos: CotizacionResultado;
  guardadoEn: number; // Date.now()
}

let cache: CacheCotizacion | null = null;

const cacheValido = () =>
  cache !== null && Date.now() - cache.guardadoEn < DURACION_CACHE_MS;

/**
 * Devuelve la cotización actual (1 USD = X PYG).
 * Nunca lanza una excepción: si la API externa falla, devuelve
 * { disponible: false } para que quien la use pueda mostrar un
 * mensaje adecuado en vez de romper la app.
 */
export async function obtenerCotizacionUsd(): Promise<CotizacionResultado> {
  if (cacheValido()) {
    return cache!.datos;
  }

  try {
    const respuesta = await fetch(URL_API_COTIZACION);

    if (!respuesta.ok) {
      throw new Error(`La API de cotización respondió con estado ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    if (datos.result !== "success") {
      throw new Error(`La API de cotización devolvió un error: ${datos["error-type"] ?? "desconocido"}`);
    }

    const tasa = datos.rates?.[MONEDA_LOCAL];

    if (typeof tasa !== "number") {
      throw new Error(`No se encontró la cotización de ${MONEDA_LOCAL} en la respuesta.`);
    }

    const resultado: CotizacionResultado = {
      disponible: true,
      tasaUsd: tasa,
      moneda: MONEDA_LOCAL,
      actualizado: datos.time_last_update_utc ?? null,
    };

    cache = { datos: resultado, guardadoEn: Date.now() };
    return resultado;
  } catch (error) {
    console.error("Error al consultar la API externa de cotización:", error);

    // Si tenemos un valor viejo en caché, mejor devolver ese
    // (aunque esté vencido) que no devolver nada.
    if (cache) {
      return cache.datos;
    }

    return {
      disponible: false,
      tasaUsd: null,
      moneda: MONEDA_LOCAL,
      actualizado: null,
      error: "No se pudo obtener la cotización del dólar en este momento.",
    };
  }
}

/**
 * Convierte un monto en guaraníes a dólares usando la cotización actual.
 * Devuelve null si la cotización no está disponible.
 */
export async function convertirAUsd(montoEnGuaranies: number): Promise<number | null> {
  const { disponible, tasaUsd } = await obtenerCotizacionUsd();

  if (!disponible || !tasaUsd) {
    return null;
  }

  return Math.round((montoEnGuaranies / tasaUsd) * 100) / 100;
}
