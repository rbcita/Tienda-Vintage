import type { Request, Response } from "express";
import { obtenerCotizacionUsd } from "../services/cotizacionService.js";

/**
 * GET /api/cotizacion
 * Devuelve la cotización actual del dólar (fuente: ExchangeRate-API),
 * usada por el frontend para mostrar los precios también en USD.
 */
export const obtenerCotizacion = async (req: Request, res: Response) => {
  const cotizacion = await obtenerCotizacionUsd();

  if (!cotizacion.disponible) {
    // 503: el problema es del servicio externo, no de esta API.
    return res.status(503).json({
      error: cotizacion.error ?? "La cotización no está disponible en este momento.",
    });
  }

  res.json(cotizacion);
};
