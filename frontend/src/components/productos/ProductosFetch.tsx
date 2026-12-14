import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../utils/api";

interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  precioUsd: number | null;
}

function ProductosFetch() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/productos")
      .then((res) => {
        if (!res.ok) throw new Error("No se pudieron cargar los productos.");
        return res.json();
      })
      .then((data) => setProductos(data))
      .catch(() => setError("No se pudieron cargar los productos. Intentá de nuevo más tarde."))
      .finally(() => setCargando(false));
  }, []);

  const eliminarProducto = async (id: number) => {
    if (!confirm("¿Seguro que querés eliminar este producto?")) return;

    try {
      const respuesta = await apiFetch(`/productos/${id}`, {
        method: "DELETE",
      });

      if (respuesta.ok) {
        setProductos((prev) => prev.filter((p) => p.id !== id));
      } else {
        const errorData = await respuesta.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error("Error al eliminar:", error);
      alert("Hubo un error de conexión con el servidor.");
    }
  };

  if (cargando) return <p>Cargando productos...</p>;
  if (error) return <p style={{ color: "#b3261e" }}>{error}</p>;

  return (
    <div>
      <h2>Productos disponibles</h2>
      {productos.length === 0 && <p>No hay productos cargados todavía.</p>}
      <ul>
        {productos.map((producto) => (
          <li key={producto.id}>
            <div className="item-card">
              <span>
                {producto.nombre} - Gs. {producto.precio.toLocaleString("es-PY")}
                {producto.precioUsd !== null ? (
                  <> (≈ USD {producto.precioUsd.toFixed(2)})</>
                ) : (
                  <> (cotización no disponible)</>
                )}{" "}
                (stock: {producto.stock})
              </span>
              <div className="item-card-acciones">
                <Link to={`/productos/${producto.id}/editar`} className="btn-editar">
                  Editar
                </Link>
                <button
                  className="btn-eliminar"
                  onClick={() => eliminarProducto(producto.id)}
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

export default ProductosFetch;
