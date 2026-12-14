import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../utils/api";
import { esCorreoValido } from "../../utils/validaciones";

function EditarUsuario() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("user");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    apiFetch(`/usuarios/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setNombre(data.nombre ?? "");
        setCorreo(data.correo ?? "");
        setRol(data.rol ?? "user");
      })
      .finally(() => setCargando(false));
  }, [id]);

  const guardar = async () => {
    if (!nombre || !correo) {
      alert("Por favor completa el nombre y el correo.");
      return;
    }

    if (!esCorreoValido(correo)) {
      alert("El correo no tiene un formato válido.");
      return;
    }

    if (password && password.length < 6) {
      alert("Si vas a cambiar la contraseña, debe tener al menos 6 caracteres.");
      return;
    }

    try {
      const respuesta = await apiFetch(`/usuarios/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        // Solo mandamos password si el usuario la escribió;
        // así no se sobreescribe con un valor vacío al editar.
        body: JSON.stringify({
          nombre,
          correo,
          rol,
          ...(password ? { password } : {}),
        }),
      });

      if (respuesta.ok) {
        alert("¡Usuario actualizado con éxito!");
        navigate("/usuarios");
      } else {
        const errorData = await respuesta.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error("Error al actualizar:", error);
      alert("Hubo un error de conexión con el servidor.");
    }
  };

  if (cargando) return <p>Cargando usuario...</p>;

  return (
    <div className="formulario-card">
      <h2>Editar Usuario</h2>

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
        <label>Correo electrónico:</label>
        <input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="input-vintage"
        />
      </div>

      <div className="campo">
        <label>Nueva contraseña (opcional):</label>
        <input
          type="password"
          placeholder="Dejar vacío para no cambiarla"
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
        Guardar cambios
      </button>
    </div>
  );
}

export default EditarUsuario;
