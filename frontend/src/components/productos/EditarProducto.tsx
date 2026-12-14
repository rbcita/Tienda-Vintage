import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../utils/api";

function EditarProducto() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [precioUsd, setPrecioUsd] = useState<number | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch(`/productos/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("No se pudo cargar el producto.");
        return res.json();
      })
      .then((data) => {
        setNombre(data.nombre ?? "");
        setPrecio(String(data.precio ?? ""));
        setStock(String(data.stock ?? ""));
        setPrecioUsd(data.precioUsd ?? null);
      })
      .catch(() => setError("No se pudo cargar el producto. Intentá de nuevo más tarde."))
      .finally(() => setCargando(false));
  }, [id]);

  const guardar = async () => {
    if (!nombre || !precio) {
      alert("Por favor completa el nombre y el precio.");
      return;
    }

    try {
      const respuesta = await apiFetch(`/productos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          precio: Number(precio),
          stock: Number(stock),
        }),
      });

      if (respuesta.ok) {
        alert("¡Producto actualizado con éxito!");
        navigate("/productos");
      } else {
        const errorData = await respuesta.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error("Error al actualizar:", error);
      alert("Hubo un error de conexión con el servidor.");
    }
  };

  if (cargando) return <p>Cargando producto...</p>;
  if (error) return <p style={{ color: "#b3261e" }}>{error}</p>;

  return (
    <div className="formulario-card">
      <h2>Editar Producto</h2>

      <div className="campo">
        <label>Nombre:</label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="input-vintage"
        />
      </div>

      <div className="campo">
        <label>Precio (Gs.):</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          className="input-vintage"
        />
        {precioUsd !== null ? (
          <small>≈ USD {precioUsd.toFixed(2)} (según cotización actual)</small>
        ) : (
          <small>Cotización no disponible</small>
        )}
      </div>

      <div className="campo">
        <label>Stock:</label>
        <input
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="input-vintage"
        />
      </div>

      <button onClick={guardar} className="btn-vintage">
        Guardar cambios
      </button>
    </div>
  );
}

export default EditarProducto;
