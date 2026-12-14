import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { esCorreoValido } from "../../utils/validaciones";

function Registro() {
  const { registrar } = useAuth();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const crearCuenta = async () => {
    setError("");

    if (!nombre || !correo || !password || !confirmarPassword) {
      setError("Por favor completa todos los campos.");
      return;
    }

    if (!esCorreoValido(correo)) {
      setError("El correo no tiene un formato válido.");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setEnviando(true);
    try {
      await registrar(nombre, correo, password);
      // registrar() ya inicia sesión automáticamente si todo sale bien
      navigate("/usuarios", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar el registro.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="formulario-card">
      <h2>Crear cuenta</h2>

      {error && <p style={{ color: "#b3261e" }}>{error}</p>}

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
        <label>Confirmar contraseña:</label>
        <input
          type="password"
          placeholder="Repetí la contraseña"
          value={confirmarPassword}
          onChange={(e) => setConfirmarPassword(e.target.value)}
          className="input-vintage"
          onKeyDown={(e) => e.key === "Enter" && crearCuenta()}
        />
      </div>

      <button onClick={crearCuenta} className="btn-vintage" disabled={enviando}>
        {enviando ? "Creando cuenta..." : "Registrarme"}
      </button>

      <p style={{ marginTop: "15px" }}>
        ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
      </p>
    </div>
  );
}

export default Registro;
