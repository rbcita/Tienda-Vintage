// Utilidad central para hablar con el backend.
// Se encarga de:
//  - Armar la URL completa a partir de la ruta relativa.
//  - Incluir automáticamente el token JWT en el header Authorization
//    cuando exista uno guardado (peticiones protegidas).
//  - Avisar al resto de la app cuando el backend responde 401
//    (token vencido o inválido) para forzar el cierre de sesión.

export const API_BASE_URL = "http://localhost:3000/api";

export const TOKEN_STORAGE_KEY = "token";

export function obtenerToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Wrapper sobre fetch que agrega el header "Authorization: Bearer <token>"
 * automáticamente cuando hay una sesión activa.
 *
 * @param path Ruta relativa a la API, ej: "/productos" o "/auth/login"
 */
export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = obtenerToken();

  const headers: HeadersInit = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const respuesta = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // Si el backend dice que el token no es válido, avisamos globalmente
  // para que el AuthContext cierre la sesión y redirija al login.
  if (respuesta.status === 401) {
    window.dispatchEvent(new CustomEvent("auth:no-autorizado"));
  }

  return respuesta;
}
