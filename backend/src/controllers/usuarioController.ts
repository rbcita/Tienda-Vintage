import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "../db/prisma.js";
import { esCorreoValido } from "../utils/validaciones.js";

const SALT_ROUNDS = 10;

// Selección de campos "seguros": nunca devolvemos el password en las respuestas.
const usuarioSinPassword = {
  id: true,
  nombre: true,
  correo: true,
  rol: true,
} as const;

export const obtenerUsuarios = async (
  req: Request,
  res: Response
) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      select: usuarioSinPassword,
    });
    res.json(usuarios);
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    res.status(500).json({ error: "No se pudieron obtener los usuarios." });
  }
};

export const obtenerUsuarioPorId = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id },
      select: usuarioSinPassword,
    });

    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado." });
    }

    res.json(usuario);
  } catch (error) {
    console.error("Error al obtener usuario:", error);
    res.status(500).json({ error: "No se pudo obtener el usuario." });
  }
};

export const crearUsuario = async (
  req: Request,
  res: Response
) => {
  const { nombre, correo, password, rol } = req.body;

  // Validación básica de campos obligatorios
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
    return res.status(400).json({ error: "El correo no tiene un formato válido." });
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: "La contraseña debe tener al menos 6 caracteres.",
    });
  }

  if (rol !== undefined && rol !== "user" && rol !== "admin") {
    return res.status(400).json({ error: "El 'rol' debe ser 'user' o 'admin'." });
  }

  try {
    const passwordHasheada = await bcrypt.hash(password, SALT_ROUNDS);

    const usuario = await prisma.usuario.create({
      data: {
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        password: passwordHasheada,
        rol: rol ?? "user",
      },
      select: usuarioSinPassword,
    });
    res.status(201).json(usuario);
  } catch (error) {
    // Error de Prisma: correo duplicado (constraint @unique)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        error: "Ya existe un usuario registrado con ese correo.",
      });
    }

    console.error("Error al crear usuario:", error);
    res.status(500).json({ error: "No se pudo crear el usuario." });
  }
};

export const actualizarUsuario = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);
  const { nombre, correo, password, rol } = req.body;

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  if (!nombre || !correo) {
    return res.status(400).json({
      error: "Los campos 'nombre' y 'correo' son obligatorios.",
    });
  }

  if (typeof nombre !== "string" || typeof correo !== "string") {
    return res.status(400).json({
      error: "'nombre' y 'correo' deben ser texto.",
    });
  }

  if (!esCorreoValido(correo)) {
    return res.status(400).json({ error: "El correo no tiene un formato válido." });
  }

  if (password !== undefined && (typeof password !== "string" || password.length < 6)) {
    return res.status(400).json({
      error: "Si se envía, la contraseña debe ser texto de al menos 6 caracteres.",
    });
  }

  if (rol !== undefined && rol !== "user" && rol !== "admin") {
    return res.status(400).json({ error: "El 'rol' debe ser 'user' o 'admin'." });
  }

  try {
    const usuario = await prisma.usuario.update({
      where: { id },
      data: {
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        ...(password ? { password: await bcrypt.hash(password, SALT_ROUNDS) } : {}),
        ...(rol ? { rol } : {}),
      },
      select: usuarioSinPassword,
    });
    res.json(usuario);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // Correo duplicado (constraint @unique)
      if (error.code === "P2002") {
        return res.status(409).json({
          error: "Ya existe un usuario registrado con ese correo.",
        });
      }
      // Registro no encontrado
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Usuario no encontrado." });
      }
    }

    console.error("Error al actualizar usuario:", error);
    res.status(500).json({ error: "No se pudo actualizar el usuario." });
  }
};

export const eliminarUsuario = async (
  req: Request,
  res: Response
) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  try {
    await prisma.usuario.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Usuario no encontrado." });
      }
      // El usuario tiene pedidos asociados (restricción de clave foránea)
      if (error.code === "P2003") {
        return res.status(409).json({
          error: "No se puede eliminar: el usuario tiene pedidos asociados.",
        });
      }
    }

    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ error: "No se pudo eliminar el usuario." });
  }
};
