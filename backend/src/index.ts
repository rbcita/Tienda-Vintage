import express from "express";
import cors from "cors";
import { logger } from "./middlewares/logger.js";
import { authMiddleware } from "./middlewares/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import productoRoutes from "./routes/productoRoutes.js";
import pedidoRoutes from "./routes/pedidoRoutes.js";
import cotizacionRoutes from "./routes/cotizacionRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

// middlewares
app.use(logger);

// rutas públicas (registro / login no requieren token)
app.use("/api/auth", authRoutes);

// rutas protegidas: requieren un token JWT válido (Authorization: Bearer <token>)
app.use("/api/usuarios", authMiddleware, usuarioRoutes);
app.use("/api/productos", authMiddleware, productoRoutes);
app.use("/api/pedidos", authMiddleware, pedidoRoutes);
// API externa de cotización del dólar (ver src/services/cotizacionService.ts)
app.use("/api/cotizacion", authMiddleware, cotizacionRoutes);

// manejador de errores global (por si algo no se atrapó en el controlador)
app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Error no controlado:", err);
  res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(3000, () => {
  console.log("Servidor en http://localhost:3000");
});
