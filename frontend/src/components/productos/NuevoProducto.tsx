import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../utils/api";

function NuevoProducto() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");

  const guardar = async () => {
    // Campos no estén vacíos antes de enviar
    if (!nombre || !precio) {
      alert("Por favor completa el nombre y el precio.");
      return;
    }

    try {
      // Petición POST a backend
      const respuesta = await apiFetch("/productos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // Enviar los datos como el backend los pide
        body: JSON.stringify({
          nombre,
          precio: Number(precio),
          stock: stock ? Number(stock) : 0,
        }),
      });

      // Verificar backend respondió con éxito (status 201)
      if (respuesta.ok) {
        alert("¡Producto guardado con éxito!");
        // Limpia las cajitas del formulario
        setNombre("");
        setPrecio("");
        setStock("");

        // Volvemos a la lista, que se vuelve a cargar al montar el componente
        navigate("/productos");
      } else {
        // Si hay un error, mostrar el mensaje de backend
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
      <h2>Nuevo Producto</h2>

      <div className="campo">
        <label>Nombre:</label>
        <input
          type="text"
          placeholder="Ej: Remera básica"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="input-vintage"
        />
      </div>

      <div className="campo">
        <label>Precio:</label>
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          className="input-vintage"
        />
      </div>

      <div className="campo">
        <label>Stock:</label>
        <input
          type="number"
          min="0"
          placeholder="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="input-vintage"
        />
      </div>

      <button onClick={guardar} className="btn-vintage">
        Guardar
      </button>
    </div>
  );
}

export default NuevoProducto;
