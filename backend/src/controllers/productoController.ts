import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma.js";
import { obtenerCotizacionUsd } from "../services/cotizacionService.js";

interface ProductoBase {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export const obtenerProductos = async (req: Request, res: Response) => {
  try {
    const productos = await prisma.producto.findMany({
      orderBy: { id: "asc" },
    });

    // Integración con API externa: convertimos el precio (en guaraníes)
    // a dólares usando la cotización del día. Si la API externa no
    // responde, seguimos devolviendo los productos igual, solo que
    // con precioUsd en null (ver cotizacionService.ts).
    const cotizacion = await obtenerCotizacionUsd();

    const productosConUsd = productos.map((producto: ProductoBase) => ({
      ...producto,
      precioUsd:
        cotizacion.disponible && cotizacion.tasaUsd
          ? Math.round((producto.precio / cotizacion.tasaUsd) * 100) / 100
          : null,
    }));

    res.json(productosConUsd);
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).json({ error: "No se pudieron obtener los productos." });
  }
};

export const obtenerProductoPorId = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  try {
    const producto = await prisma.producto.findUnique({ where: { id } });

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    const cotizacion = await obtenerCotizacionUsd();
    const precioUsd =
      cotizacion.disponible && cotizacion.tasaUsd
        ? Math.round((producto.precio / cotizacion.tasaUsd) * 100) / 100
        : null;

    res.json({ ...producto, precioUsd });
  } catch (error) {
    console.error("Error al obtener producto:", error);
    res.status(500).json({ error: "No se pudo obtener el producto." });
  }
};

const validarDatosProducto = (body: any) => {
  const { nombre, precio, stock } = body;

  if (!nombre || typeof nombre !== "string") {
    return "El campo 'nombre' es obligatorio y debe ser texto.";
  }

  if (precio === undefined || precio === null || Number.isNaN(Number(precio))) {
    return "El campo 'precio' es obligatorio y debe ser numérico.";
  }

  if (Number(precio) <= 0) {
    return "El 'precio' debe ser mayor a 0.";
  }

  if (stock !== undefined && (Number.isNaN(Number(stock)) || Number(stock) < 0)) {
    return "El 'stock' debe ser un número mayor o igual a 0.";
  }

  return null;
};

export const crearProducto = async (req: Request, res: Response) => {
  const errorValidacion = validarDatosProducto(req.body);
  if (errorValidacion) {
    return res.status(400).json({ error: errorValidacion });
  }

  const { nombre, precio, stock } = req.body;

  try {
    const producto = await prisma.producto.create({
      data: {
        nombre: nombre.trim(),
        precio: Number(precio),
        stock: stock !== undefined ? Number(stock) : 0,
      },
    });
    res.status(201).json(producto);
  } catch (error) {
    console.error("Error al crear producto:", error);
    res.status(500).json({ error: "No se pudo crear el producto." });
  }
};

export const actualizarProducto = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  const errorValidacion = validarDatosProducto(req.body);
  if (errorValidacion) {
    return res.status(400).json({ error: errorValidacion });
  }

  const { nombre, precio, stock } = req.body;

  try {
    const producto = await prisma.producto.update({
      where: { id },
      data: {
        nombre: nombre.trim(),
        precio: Number(precio),
        stock: Number(stock),
      },
    });
    res.json(producto);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }

    console.error("Error al actualizar producto:", error);
    res.status(500).json({ error: "No se pudo actualizar el producto." });
  }
};

export const eliminarProducto = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "El id debe ser un número." });
  }

  try {
    await prisma.producto.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return res.status(404).json({ error: "Producto no encontrado." });
      }
      if (error.code === "P2003") {
        return res.status(409).json({
          error: "No se puede eliminar: el producto está incluido en algún pedido.",
        });
      }
    }

    console.error("Error al eliminar producto:", error);
    res.status(500).json({ error: "No se pudo eliminar el producto." });
  }
};
