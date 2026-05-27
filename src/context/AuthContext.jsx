/**
 * Autenticación con Supabase (email/contraseña y Google).
 * @module context/AuthContext
 */

import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from 'react';
import { MIN_PASSWORD_LENGTH } from '../constants/auth';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchProfile,
  mapAuthUserToSession,
  upsertProfile,
} from '../utils/profiles';
import { isStaffRole } from '../constants/fulfillment';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

/**
 * @param {import('@supabase/supabase-js').User} authUser
 */
const resolveSessionUser = async (authUser) => {
  const profile = await fetchProfile(authUser.id);
  return mapAuthUserToSession(authUser, profile);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthReady(true);
      return undefined;
    }

    let mounted = true;

    const initSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      if (data.session?.user) {
        const sessionUser = await resolveSessionUser(data.session.user);
        if (mounted) setCurrentUser(sessionUser);
      }

      setAuthReady(true);
    };

    initSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;

        if (session?.user) {
          const sessionUser = await resolveSessionUser(session.user);
          setCurrentUser(sessionUser);
        } else {
          setCurrentUser(null);
        }

        setAuthReady(true);
      },
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const register = useCallback(async ({ name, email, password, birthDate }) => {
    if (!isSupabaseConfigured) {
      return { ok: false, error: 'not_configured' };
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
      return { ok: false, error: 'invalid_fields' };
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return { ok: false, error: 'weak_password' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: trimmedName,
          birth_date: birthDate || null,
        },
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('already registered') || msg.includes('already exists')) {
        return { ok: false, error: 'email_exists' };
      }
      if (msg.includes('password')) {
        return { ok: false, error: 'weak_password' };
      }
      return { ok: false, error: 'unknown', message: error.message };
    }

    if (data.user) {
      try {
        await upsertProfile(data.user.id, {
          fullName: trimmedName,
          birthDate: birthDate || null,
        });
      } catch {
        /* el trigger en BD puede haber creado el perfil */
      }
    }

    if (!data.session) {
      return {
        ok: true,
        needsEmailConfirmation: true,
        email: normalizedEmail,
      };
    }

    const sessionUser = await resolveSessionUser(data.user);
    setCurrentUser(sessionUser);

    return { ok: true, user: sessionUser };
  }, []);

  const login = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) {
      return { ok: false, error: 'not_configured' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error) {
      return { ok: false, error: 'invalid_credentials' };
    }

    const sessionUser = await resolveSessionUser(data.user);
    setCurrentUser(sessionUser);

    return { ok: true, user: sessionUser };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseConfigured) {
      return { ok: false, error: 'not_configured' };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      return { ok: false, error: 'google_failed', message: error.message };
    }

    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
  }, []);

  const isAuthenticated = Boolean(currentUser);
  const isStaff = isStaffRole(currentUser?.role);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        isStaff,
        authReady,
        isSupabaseConfigured,
        register,
        login,
        signInWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
