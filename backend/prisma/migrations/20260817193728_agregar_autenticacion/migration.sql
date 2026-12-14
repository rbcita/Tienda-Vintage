-- AlterTable
-- Agrega los campos necesarios para autenticación (registro/login con JWT).
-- "password" se agrega como NOT NULL con un valor por defecto temporal para no
-- romper filas existentes; ese default se quita justo después. Si ya tenías
-- usuarios cargados, sus contraseñas quedarán con el
-- valor temporal "changeme" (hasheado más abajo) y deberán resetearlas.
ALTER TABLE "Usuario" ADD COLUMN "rol" TEXT NOT NULL DEFAULT 'user';
ALTER TABLE "Usuario" ADD COLUMN "password" TEXT NOT NULL DEFAULT '$2b$10$1KLH5W/fmWES3zY6RQOIGum4Mw11QNoFrlrlmjmxHk6Z3/tcVRKV.';
-- El hash de arriba corresponde a la contraseña temporal "changeme".

ALTER TABLE "Usuario" ALTER COLUMN "password" DROP DEFAULT;
