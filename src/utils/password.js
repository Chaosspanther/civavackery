/**
 * Hash simple de contraseña para almacenamiento local (demo).
 * En producción usar backend con bcrypt/Argon2.
 */

export const hashPassword = async (password) => {
  const data = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};
