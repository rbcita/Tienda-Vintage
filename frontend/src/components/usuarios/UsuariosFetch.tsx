import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../utils/api";

interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
}

function UsuariosFetch() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarUsuarios = () => {
    setCargando(true);
    apiFetch("/usuarios")
      .then((res) => res.json())
      .then((data) => setUsuarios(data))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const eliminarUsuario = async (id: number) => {
    if (!confirm("¿Seguro que querés eliminar este usuario?")) return;

    try {
      const respuesta = await apiFetch(`/usuarios/${id}`, {
        method: "DELETE",
      });

      if (respuesta.ok) {
        setUsuarios((prev) => prev.filter((u) => u.id !== id));
      } else {
        const errorData = await respuesta.json();
        alert(errorData.error);
      }
    } catch (error) {
      console.error("Error al eliminar:", error);
      alert("Hubo un error de conexión con el servidor.");
    }
  };

  if (cargando) return <p>Cargando usuarios...</p>;

  return (
    <div>
      <h2>Usuarios registrados</h2>
      {usuarios.length === 0 && <p>No hay usuarios registrados todavía.</p>}
      <ul>
        {usuarios.map((usuario) => (
          <li key={usuario.id}>
            <div className="item-card">
              <span>
                {usuario.nombre} - {usuario.correo} ({usuario.rol})
              </span>
              <div className="item-card-acciones">
                <Link to={`/usuarios/${usuario.id}/editar`} className="btn-editar">
                  Editar
                </Link>
                <button
                  className="btn-eliminar"
                  onClick={() => eliminarUsuario(usuario.id)}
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

export default UsuariosFetch;
