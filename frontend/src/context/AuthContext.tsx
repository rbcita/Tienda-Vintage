import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, obtenerToken, TOKEN_STORAGE_KEY } from "../utils/api";

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  estaAutenticado: boolean;
  cargando: boolean;
  login: (correo: string, password: string) => Promise<void>;
  registrar: (nombre: string, correo: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  // Empieza en true: mientras se valida el token guardado no sabemos aún
  // si el usuario está autenticado o no.
  const [cargando, setCargando] = useState(true);

  // Al montar la app, si hay un token guardado, lo validamos contra el
  // backend (GET /api/auth/perfil) para reconstruir la sesión.
  useEffect(() => {
    const validarSesion = async () => {
      const token = obtenerToken();

      if (!token) {
        setCargando(false);
        return;
      }

      try {
        const respuesta = await apiFetch("/auth/perfil");

        if (respuesta.ok) {
          const datos = await respuesta.json();
          setUsuario(datos);
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      } catch (error) {
        console.error("Error al validar la sesión:", error);
      } finally {
        setCargando(false);
      }
    };

    validarSesion();
  }, []);

  // Si cualquier petición protegida responde 401, cerramos sesión.
  useEffect(() => {
    const cerrarPorTokenInvalido = () => {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUsuario(null);
    };

    window.addEventListener("auth:no-autorizado", cerrarPorTokenInvalido);
    return () =>
      window.removeEventListener("auth:no-autorizado", cerrarPorTokenInvalido);
  }, []);

  const login = async (correo: string, password: string) => {
    const respuesta = await apiFetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, password }),
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos.error || "No se pudo iniciar sesión.");
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, datos.token);
    setUsuario(datos.usuario);
  };

  const registrar = async (nombre: string, correo: string, password: string) => {
    const respuesta = await apiFetch("/auth/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, correo, password }),
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos.error || "No se pudo registrar el usuario.");
    }

    // Después de registrarse, iniciamos sesión automáticamente
    // para no pedirle al usuario que cargue las credenciales dos veces.
    await login(correo, password);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        estaAutenticado: usuario !== null,
        cargando,
        login,
        registrar,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error("useAuth debe usarse dentro de un <AuthProvider>.");
  }
  return contexto;
}
