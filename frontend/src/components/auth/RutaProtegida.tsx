import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/**
 * Envuelve una ruta que requiere sesión iniciada.
 * Si el usuario no está autenticado, lo redirige a /login
 * (y recuerda a dónde quería ir, para volver ahí después de loguearse).
 */
function RutaProtegida({ children }: { children: ReactNode }) {
  const { estaAutenticado, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <p>Verificando sesión...</p>;
  }

  if (!estaAutenticado) {
    return <Navigate to="/login" state={{ desde: location }} replace />;
  }

  return <>{children}</>;
}

export default RutaProtegida;
