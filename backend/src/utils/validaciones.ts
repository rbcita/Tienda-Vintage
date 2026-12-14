// Validaciones simples reutilizadas por varios controladores.

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const esCorreoValido = (correo: string): boolean => REGEX_CORREO.test(correo);
