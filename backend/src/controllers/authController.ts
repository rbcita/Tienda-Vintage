import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db/prisma.js";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/jwt.js";
import type { PayloadToken } from "../types/auth.js";
import { esCorreoValido } from "../utils/validaciones.js";

const SALT_ROUNDS = 10;

// Selección de campos "seguros" del usuario: nunca devolvemos el password.
const usuarioSinPassword = {
  id: true,
  nombre: true,
  correo: true,
  rol: true,
} as const;

const generarToken = (payload: PayloadToken) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);
};

/**
 * POST /api/auth/registro
 * Crea un nuevo usuario con contraseña encriptada (bcrypt).
 * El rol siempre se fuerza a "user": nadie puede autoregistrarse como admin.
 */
export const registrar = async (req: Request, res: Response) => {
  const { nombre, correo, password } = req.body;

  if (!nombre || !correo || !password) {
    return res.status(400).json({
      error: "Los campos 'nombre', 'correo' y 'password' son obligatorios.",
    });
  }

  if (
    typeof nombre !== "string" ||
    typeof correo !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({
      error: "'nombre', 'correo' y 'password' deben ser texto.",
    });
  }

  if (!esCorreoValido(correo)) {
    return res.status(400).json({
      error: "El correo no tiene un formato válido.",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: "La contraseña debe tener al menos 6 caracteres.",
    });
  }

  try {
    const passwordHasheada = await bcrypt.hash(password, SALT_ROUNDS);

    const usuario = await prisma.usuario.create({
      data: {
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        password: passwordHasheada,
        rol: "user",
      },
      select: usuarioSinPassword,
    });

    res.status(201).json({
      mensaje: "Usuario registrado con éxito.",
      usuario,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        error: "Ya existe un usuario registrado con ese correo.",
      });
    }

    console.error("Error al registrar usuario:", error);
    res.status(500).json({ error: "No se pudo registrar el usuario." });
  }
};

/**
 * POST /api/auth/login
 * Valida credenciales y devuelve un token JWT.
 */
export const login = async (req: Request, res: Response) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    return res.status(400).json({
      error: "Los campos 'correo' y 'password' son obligatorios.",
    });
  }

  try {
    const usuario = await prisma.usuario.findUnique({
      where: { correo: correo.trim().toLowerCase() },
    });

    // Mensaje genérico a propósito: no revelamos si falló el correo o la contraseña.
    if (!usuario) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    }

    const passwordValida = await bcrypt.compare(password, usuario.password);

    if (!passwordValida) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    }

    const token = generarToken({
      id: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol,
    });

    res.json({
      mensaje: "Inicio de sesión exitoso.",
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    res.status(500).json({ error: "No se pudo iniciar sesión." });
  }
};

/**
 * GET /api/auth/perfil
 * Ruta protegida de ejemplo: devuelve los datos del usuario autenticado
 * a partir del token (útil para el frontend al recargar la página).
 */
export const perfil = async (req: Request, res: Response) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuario!.id },
      select: usuarioSinPassword,
    });

    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    res.json(usuario);
  } catch (error) {
    console.error("Error al obtener perfil:", error);
    res.status(500).json({ error: "No se pudo obtener el perfil." });
  }
};
