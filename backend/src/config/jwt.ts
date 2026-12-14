import "dotenv/config";

// Clave secreta para firmar/verificar los tokens JWT.
// Se lee desde la variable de entorno JWT_SECRET (ver .env.example).
export const JWT_SECRET: string = process.env.JWT_SECRET || "";

// Tiempo de expiración del token (ej: "2h", "7d", "3600").
export const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || "2h";

if (!JWT_SECRET) {
  console.warn(
    "[ADVERTENCIA] No se definió JWT_SECRET en el .env. " +
      "Copiá .env.example a .env y completá los valores antes de usar login/registro."
  );
}
