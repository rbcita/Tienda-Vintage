import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { esCorreoValido } from "../../utils/validaciones";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Si RutaProtegida nos mandó para acá, "desde" tiene la página original
  // a la que queríamos ir antes de que nos pidiera loguearnos.
  const desde = (location.state as { desde?: Location })?.desde?.pathname || "/usuarios";

  const iniciarSesion = async () => {
    setError("");

    if (!correo || !password) {
      setError("Por favor completa el correo y la contraseña.");
      return;
    }

    if (!esCorreoValido(correo)) {
      setError("El correo no tiene un formato válido.");
      return;
    }

    setEnviando(true);
    try {
      await login(correo, password);
      navigate(desde, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="formulario-card">
      <h2>Iniciar sesión</h2>

      {error && <p style={{ color: "#b3261e" }}>{error}</p>}

      <div className="campo">
        <label>Correo electrónico:</label>
        <input
          type="email"
          placeholder="correo@ejemplo.com"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          className="input-vintage"
          onKeyDown={(e) => e.key === "Enter" && iniciarSesion()}
        />
      </div>

      <div className="campo">
        <label>Contraseña:</label>
        <input
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-vintage"
          onKeyDown={(e) => e.key === "Enter" && iniciarSesion()}
        />
      </div>

      <button onClick={iniciarSesion} className="btn-vintage" disabled={enviando}>
        {enviando ? "Ingresando..." : "Ingresar"}
      </button>

      <p style={{ marginTop: "15px" }}>
        ¿No tenés cuenta? <Link to="/registro">Registrate acá</Link>
      </p>
    </div>
  );
}

export default Login;
