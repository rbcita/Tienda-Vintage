import { Router } from "express";
import { obtenerCotizacion } from "../controllers/cotizacionController.js";

const router = Router();

router.get("/", obtenerCotizacion);

export default router;
