import { Router } from "express";
import { registrar, login, perfil } from "../controllers/authController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

// Rutas públicas
router.post("/registro", registrar);
router.post("/login", login);

// Ruta protegida: devuelve los datos del usuario logueado a partir del token
router.get("/perfil", authMiddleware, perfil);

export default router;
