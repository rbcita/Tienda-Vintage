import { Router } from "express";
import {
  obtenerPedidos,
  obtenerPedidoPorId,
  crearPedido,
  actualizarEstadoPedido,
  eliminarPedido,
} from "../controllers/pedidoController.js";

const router = Router();

router.get("/", obtenerPedidos);
router.get("/:id", obtenerPedidoPorId);
router.post("/", crearPedido);
router.put("/:id", actualizarEstadoPedido);
router.delete("/:id", eliminarPedido);

export default router;
