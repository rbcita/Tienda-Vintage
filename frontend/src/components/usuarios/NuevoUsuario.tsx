import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../utils/api";
import { esCorreoValido } from "../../utils/validaciones";

function NuevoUsuario() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("user");

  const guardar = async () => {
    // Campos no estén vacíos antes de enviar
    if (!nombre || !correo || !password) {
      alert("Por favor completa el nombre, el correo y la contraseña.");
      return;
    }

    if (!esCorreoValido(correo)) {
      alert("El correo no tiene un formato válido.");
      return;
    }

    if (password.length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    try {
      // Petición POST a backend (esta ruta ahora requiere estar logueado)
      const respuesta = await apiFetch("/usuarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // Enviar los datos como el backend los pide
        body: JSON.stringify({ nombre, correo, password, rol }),
      });

      // Verificar backend respondió con éxito (status 201)
      if (respuesta.ok) {
        alert("¡Usuario guardado con éxito!");
        // Limpia las cajitas del formulario
        setNombre("");
        setCorreo("");
        setPassword("");
        setRol("user");

        // Volvemos a la lista, que se vuelve a cargar al montar el componente
        navigate("/usuarios");
      } else {
        // Si hay un error (ej. correo duplicado), mostrar el mensaje de backend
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
      <h2>Nuevo Usuario</h2>

      <div className="campo">
        <label>Nombre:</label>
        <input
          type="text"
          placeholder="Ej: Rebeca"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="input-vintage"
        />
      </div>

      <div className="campo">
        <label>Correo electrónico:</label>
        <input
          type="email"
          placeholder="correo@ejemplo.com"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="input-vintage"
        />
      </div>

      <div className="campo">
        <label>Contraseña:</label>
        <input
          type="password"
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-vintage"
        />
      </div>

      <div className="campo">
        <label>Rol:</label>
        <select
          value={rol}
          onChange={(e) => setRol(e.target.value)}
          className="input-vintage"
        >
          <option value="user">Usuario</option>
          <option value="admin">Administrador</option>
        </select>
      </div>

      <button onClick={guardar} className="btn-vintage">
        Guardar
      </button>
    </div>
  );
}

export default NuevoUsuario;
