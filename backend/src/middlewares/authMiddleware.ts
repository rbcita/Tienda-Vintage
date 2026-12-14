import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt.js";
import type { PayloadToken } from "../types/auth.js";

/**
 * Middleware de autenticación.
 * Verifica que la petición incluya un token JWT válido en el header:
 *   Authorization: Bearer <token>
 *
 * Si el token es válido, guarda los datos del usuario en req.usuario
 * y deja continuar la petición. Si no, responde 401.
 */
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "No se proporcionó un token de autenticación. Iniciá sesión para continuar.",
    });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token no proporcionado." });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as PayloadToken;
    req.usuario = payload;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: "El token expiró. Iniciá sesión nuevamente." });
    }
    return res.status(401).json({ error: "Token inválido." });
  }
};

/**
 * Middleware opcional para restringir por rol.
 * Uso: router.delete("/:id", authMiddleware, autorizarRoles("admin"), eliminarUsuario)
 */
export const autorizarRoles = (...rolesPermitidos: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return res.status(401).json({ error: "No autenticado." });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        error: "No tenés permisos suficientes para realizar esta acción.",
      });
    }

    next();
  };
};
