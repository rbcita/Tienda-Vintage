import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import logoTienda from "../../assets/logo_tienda_vintage.jpg";
function Navbar() {
  const { estaAutenticado, usuario, logout } = useAuth();
  const navigate = useNavigate();

  const linkClase = ({ isActive }: { isActive: boolean }) =>
    "nav-link-vintage" + (isActive ? " nav-link-vintage-activo" : "");

  const cerrarSesion = () => {
    logout();
    navigate("/login");
  };

  if (!estaAutenticado) {
    return (
      <nav className="navbar-vintage">
        <NavLink to="/login" className={linkClase}>
          Iniciar sesión
        </NavLink>
        <NavLink to="/registro" className={linkClase}>
          Registrarme
        </NavLink>
      </nav>
    );
  }

  return (
    <nav className="navbar-vintage">
      
      <div style={{ display: "flex", alignItems: "center", gap: "15px", marginRight: "auto" }}>
  <img src={logoTienda} alt="Logo Tienda" className="logo-vintage" />
  <span>Hola, {usuario?.nombre}</span>
</div>
      <NavLink to="/usuarios" className={linkClase}>
        Usuarios
      </NavLink>
      <NavLink to="/productos" className={linkClase}>
        Productos
      </NavLink>
      <NavLink to="/pedidos" className={linkClase}>
        Pedidos
      </NavLink>
      <button onClick={cerrarSesion} className="btn-eliminar">
        Cerrar sesión
      </button>
    </nav>
  );
}

export default Navbar;
