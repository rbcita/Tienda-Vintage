import { useEffect, useState } from "react";
import { apiFetch } from "../../utils/api";

interface Cotizacion {
  disponible: boolean;
  tasaUsd: number | null;
  moneda: string;
  actualizado: string | null;
}

/**
 * Muestra la cotización actual del dólar, obtenida desde el backend,
 * que a su vez la consume de una API externa (ExchangeRate-API).
 * Ver: backend/src/services/cotizacionService.ts
 */
function CotizacionBanner() {
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    apiFetch("/cotizacion")
      .then(async (res) => {
        if (!res.ok) {
          const datos = await res.json().catch(() => null);
          throw new Error(datos?.error || "Cotización no disponible.");
        }
        return res.json();
      })
      .then((data) => setCotizacion(data))
      .catch(() => setCotizacion(null))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return <p className="cotizacion-banner">Consultando cotización del dólar...</p>;
  }

  if (!cotizacion || !cotizacion.disponible || !cotizacion.tasaUsd) {
    return (
      <p className="cotizacion-banner cotizacion-banner-error">
        No se pudo obtener la cotización del dólar en este momento. Los
        precios se muestran solo en guaraníes.
      </p>
    );
  }

  return (
    <p className="cotizacion-banner">
      Cotización: 1 USD ≈ Gs. {cotizacion.tasaUsd.toLocaleString("es-PY")}{" "}
      <span className="cotizacion-fuente">(fuente: ExchangeRate-API)</span>
    </p>
  );
}

export default CotizacionBanner;
