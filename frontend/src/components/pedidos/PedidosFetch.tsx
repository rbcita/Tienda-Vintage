import { useEffect, useState } from "react";
import { apiFetch } from "../../utils/api";

interface Producto {
  id: number;
  nombre: string;
  precio: number;
}

interface DetallePedido {
  id: number;
  cantidad: number;
  precioUnitario: number;
  producto: Producto;
}

interface Usuario {
  id: number;
  nombre: string;
  correo: string;
}

interface Pedido {
  id: number;
  fecha: string;
  estado: string;
  usuario: Usuario;
  detalles: DetallePedido[];
}

const ESTADOS = ["pendiente", "enviado", "completado", "cancelado"];

function PedidosFetch() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarPedidos = () => {
    setCargando(true);
    apiFetch("/pedidos")
      .then((res) => res.json())
      .then((data) => setPedidos(data))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  const calcularTotal = (detalles: DetallePedido[]) =>
    detalles.reduce((total, d) => total + d.cantidad * d.precioUnitario, 0);

  const cambiarEstado = async (id: number, estado: string) => {
    try {
      const respuesta = await apiFetch(`/pedidos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
      });

      if (respuesta.ok) {
        const actualizado = await respuesta.json();
        setPedidos((prev) =>
          prev.map((p) => (p.id === id ? actualizado : p))
        );
      } else {
        const errorData = await respuesta.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error("Error al actualizar estado:", error);
      alert("Hubo un error de conexión con el servidor.");
    }
  };

  const eliminarPedido = async (id: number) => {
    if (!confirm("¿Seguro que querés eliminar este pedido?")) return;

    try {
      const respuesta = await apiFetch(`/pedidos/${id}`, {
        method: "DELETE",
      });

      if (respuesta.ok) {
        setPedidos((prev) => prev.filter((p) => p.id !== id));
      } else {
        const errorData = await respuesta.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error("Error al eliminar:", error);
      alert("Hubo un error de conexión con el servidor.");
    }
  };

  if (cargando) return <p>Cargando pedidos...</p>;

  return (
    <div>
      <h2>Pedidos realizados</h2>
      {pedidos.length === 0 && <p>No hay pedidos registrados todavía.</p>}
      <ul>
        {pedidos.map((pedido) => (
          <li key={pedido.id}>
            <div className="item-card">
              <span>
                <strong>Pedido #{pedido.id}</strong> - {pedido.usuario.nombre} (
                {pedido.usuario.correo})
              </span>
              <span>{new Date(pedido.fecha).toLocaleString()}</span>

              {pedido.detalles.map((detalle) => (
                <p key={detalle.id} className="detalle-pedido">
                  {detalle.cantidad} x {detalle.producto.nombre} — $
                  {(detalle.cantidad * detalle.precioUnitario).toFixed(2)}
                </p>
              ))}

              <span>
                <strong>Total: ${calcularTotal(pedido.detalles).toFixed(2)}</strong>
              </span>

              <div className="item-card-acciones">
                <select
                  className="select-vintage"
                  value={pedido.estado}
                  onChange={(e) => cambiarEstado(pedido.id, e.target.value)}
                >
                  {ESTADOS.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado}
                    </option>
                  ))}
                </select>
                <button
                  className="btn-eliminar"
                  onClick={() => eliminarPedido(pedido.id)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PedidosFetch;
