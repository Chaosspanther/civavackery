/**
 * Perfiles de usuario en Supabase.
 * @module utils/profiles
 */

import { supabase } from '../lib/supabase';
import { ROLE_CUSTOMER } from '../constants/fulfillment';

/**
 * @param {import('@supabase/supabase-js').User} authUser
 * @param {object|null} profileRow
 * @returns {{ id: string, name: string, email: string, birthDate: string|null, role: string }}
 */
export const mapAuthUserToSession = (authUser, profileRow) => {
  const meta = authUser.user_metadata || {};
  const name =
    profileRow?.full_name ||
    meta.full_name ||
    meta.name ||
    authUser.email?.split('@')[0] ||
    'Usuario';

  return {
    id: authUser.id,
    name,
    email: authUser.email || '',
    birthDate: profileRow?.birth_date || meta.birth_date || null,
    role: profileRow?.role || ROLE_CUSTOMER,
  };
};

/**
 * @param {string} userId
 * @returns {Promise<object|null>}
 */
export const fetchProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, birth_date, role')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('[profiles] fetchProfile', error.message);
    return null;
  }

  return data;
};

/**
 * @param {string} userId
 * @param {{ fullName: string, birthDate?: string|null }} payload
 */
export const upsertProfile = async (userId, { fullName, birthDate }) => {
  const { error } = await supabase.from('profiles').upsert(
    {
      id: userId,
      full_name: fullName,
      birth_date: birthDate || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  );

  if (error) {
    console.error('[profiles] upsertProfile', error.message);
    throw error;
  }
};
