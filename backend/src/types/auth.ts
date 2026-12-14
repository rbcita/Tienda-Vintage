// Forma de la información que guardamos dentro del JWT.
export interface PayloadToken {
  id: number;
  correo: string;
  rol: string;
}

// Extiende el tipo Request de Express para poder guardar el usuario
// autenticado (extraído del token) en req.usuario dentro del middleware.
declare global {
  namespace Express {
    interface Request {
      usuario?: PayloadToken;
    }
  }
}

export {};
