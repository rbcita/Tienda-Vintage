import type { Request, Response } from "express";
import { Prisma, type Producto } from "@prisma/client";
import { prisma } from "../db/prisma.js";

// Incluye la info relacionada: el usuario dueño del pedido y, dentro de cada
// detalle, el producto correspondiente. Así se resuelve la relación N:N.
const incluirRelaciones = {
  usuario: {
    select: { id: true, nombre: true, correo: true },
  },
  detalles: {
    include: {
      producto: true,
    },
  },
};

export const obtenerPedidos = async (req: Request, res: Response) => {
  try {
    const pedidos = await prisma.pedido.findMany({
      include: incluirRelaciones,
      orderBy: { id: "desc" },
    });
    res.json(pedidos);
  } catch (error) {
    console.error("Error al obtener pedidos:", error);
    res.status(500).json({ error: "No se pudieron obtener los pedidos." });
  }
};

export const obtenerPedidoPorId = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  try {
    const pedido = await prisma.pedido.findUnique({
      where: { id },
      include: incluirRelaciones,
    });

    if (!pedido) {
      return res.status(404).json({ error: "Pedido no encontrado." });
    }

    res.json(pedido);
  } catch (error) {
    console.error("Error al obtener pedido:", error);
    res.status(500).json({ error: "No se pudo obtener el pedido." });
  }
};

interface ItemPedido {
  productoId: number;
  cantidad: number;
}

export const crearPedido = async (req: Request, res: Response) => {
  const { usuarioId, items } = req.body as {
    usuarioId: number;
    items: ItemPedido[];
  };

  // Validación básica
  if (!usuarioId || Number.isNaN(Number(usuarioId))) {
    return res.status(400).json({ error: "Debe indicar un 'usuarioId' válido." });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      error: "El pedido debe incluir al menos un producto en 'items'.",
    });
  }

  for (const item of items) {
    if (!item.productoId || !item.cantidad || Number(item.cantidad) <= 0) {
      return res.status(400).json({
        error: "Cada ítem debe tener 'productoId' y 'cantidad' mayor a 0.",
      });
    }
  }

  try {
    // Verificamos que el usuario exista
    const usuario = await prisma.usuario.findUnique({
      where: { id: Number(usuarioId) },
    });
    if (!usuario) {
      return res.status(404).json({ error: "El usuario indicado no existe." });
    }

    // Buscamos los productos para tomar su precio actual
    const idsProductos = items.map((i) => Number(i.productoId));
    const productos = await prisma.producto.findMany({
      where: { id: { in: idsProductos } },
    });

    if (productos.length !== idsProductos.length) {
      return res.status(404).json({
        error: "Uno o más productos indicados no existen.",
      });
    }

    // Creamos el pedido junto con sus detalles en una sola transacción
    const pedido = await prisma.pedido.create({
      data: {
        usuarioId: Number(usuarioId),
        detalles: {
          create: items.map((item) => {
            const producto = productos.find(
              (p: Producto) => p.id === Number(item.productoId)
            )!;
            return {
              productoId: producto.id,
              cantidad: Number(item.cantidad),
              precioUnitario: producto.precio,
            };
          }),
        },
      },
      include: incluirRelaciones,
    });

    res.status(201).json(pedido);
  } catch (error) {
    console.error("Error al crear pedido:", error);
    res.status(500).json({ error: "No se pudo crear el pedido." });
  }
};

export const actualizarEstadoPedido = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { estado } = req.body;

  const estadosValidos = ["pendiente", "enviado", "completado", "cancelado"];

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  if (!estado || !estadosValidos.includes(estado)) {
    return res.status(400).json({
      error: `El campo 'estado' debe ser uno de: ${estadosValidos.join(", ")}.`,
    });
  }

  try {
    const pedido = await prisma.pedido.update({
      where: { id },
      data: { estado },
      include: incluirRelaciones,
    });
    res.json(pedido);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({ error: "Pedido no encontrado." });
    }

    console.error("Error al actualizar pedido:", error);
    res.status(500).json({ error: "No se pudo actualizar el pedido." });
  }
};

export const eliminarPedido = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  try {
    // Los detalles se eliminan en cascada (onDelete: Cascade en el schema)
    await prisma.pedido.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({ error: "Pedido no encontrado." });
    }

    console.error("Error al eliminar pedido:", error);
    res.status(500).json({ error: "No se pudo eliminar el pedido." });
  }
};
