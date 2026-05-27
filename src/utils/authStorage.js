/**
 * Limpieza de auth antigua en localStorage (demo previa a Supabase).
 * @module utils/authStorage
 */

const LEGACY_USERS_KEY = 'civabakery_users';

const LEGACY_SESSION_KEY = 'civabakery_session';

/** Elimina claves de sesión locales obsoletas. */
export const clearLegacyAuthStorage = () => {
  try {
    localStorage.removeItem(LEGACY_USERS_KEY);
    localStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {
    /* ignore */
  }
};
