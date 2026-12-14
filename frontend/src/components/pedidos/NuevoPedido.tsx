import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../utils/api";

interface Usuario {
  id: number;
  nombre: string;
  correo: string;
}

interface Producto {
  id: number;
  nombre: string;
  precio: number;
}

interface ItemForm {
  productoId: string;
  cantidad: string;
}

function NuevoPedido() {
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [usuarioId, setUsuarioId] = useState("");
  const [items, setItems] = useState<ItemForm[]>([{ productoId: "", cantidad: "1" }]);

  useEffect(() => {
    apiFetch("/usuarios")
      .then((res) => res.json())
      .then(setUsuarios);

    apiFetch("/productos")
      .then((res) => res.json())
      .then(setProductos);
  }, []);

  const actualizarItem = (index: number, campo: keyof ItemForm, valor: string) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [campo]: valor } : item))
    );
  };

  const agregarItem = () => {
    setItems((prev) => [...prev, { productoId: "", cantidad: "1" }]);
  };

  const quitarItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const guardar = async () => {
    if (!usuarioId) {
      alert("Por favor seleccioná un usuario.");
      return;
    }

    const itemsValidos = items.filter((i) => i.productoId && Number(i.cantidad) > 0);
    if (itemsValidos.length === 0) {
      alert("Agregá al menos un producto con cantidad válida.");
      return;
    }

    try {
      const respuesta = await apiFetch("/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId: Number(usuarioId),
          items: itemsValidos.map((i) => ({
            productoId: Number(i.productoId),
            cantidad: Number(i.cantidad),
          })),
        }),
      });

      if (respuesta.ok) {
        alert("¡Pedido creado con éxito!");
        navigate("/pedidos");
      } else {
        const errorData = await respuesta.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Hubo un error de conexión con el servidor.");
    }
  };

  return (
    <div className="formulario-card">
      <h2>Nuevo Pedido</h2>

      <div className="campo">
        <label>Usuario:</label>
        <select
          className="select-vintage"
          value={usuarioId}
          onChange={(e) => setUsuarioId(e.target.value)}
        >
          <option value="">Seleccioná un usuario</option>
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nombre} ({u.correo})
            </option>
          ))}
        </select>
      </div>

      <div className="campo">
        <label>Productos:</label>
        {items.map((item, index) => (
          <div key={index} className="fila-item-pedido">
            <select
              className="select-vintage"
              value={item.productoId}
              onChange={(e) => actualizarItem(index, "productoId", e.target.value)}
            >
              <option value="">Producto</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} (${p.precio})
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              className="input-vintage"
              style={{ maxWidth: "80px" }}
              value={item.cantidad}
              onChange={(e) => actualizarItem(index, "cantidad", e.target.value)}
            />
            {items.length > 1 && (
              <button
                type="button"
                className="btn-eliminar"
                onClick={() => quitarItem(index)}
              >
                X
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn-editar" onClick={agregarItem}>
          + Agregar producto
        </button>
      </div>

      <button onClick={guardar} className="btn-vintage">
        Crear Pedido
      </button>
    </div>
  );
}

export default NuevoPedido;
