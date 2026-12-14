import { Link } from "react-router-dom";
import UsuariosFetch from "../components/usuarios/UsuariosFetch";

function UsuariosPage() {
  return (
    <div>
      <Link to="/usuarios/nuevo" className="btn-vintage" style={{ display: "inline-block", marginBottom: "10px" }}>
        + Nuevo Usuario
      </Link>
      <UsuariosFetch />
    </div>
  );
}

export default UsuariosPage;
