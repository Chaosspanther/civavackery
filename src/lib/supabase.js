/**
 * Cliente Supabase (Auth + PostgreSQL).
 * @module lib/supabase
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Supabase] Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env',
  );
}

export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || '',
);

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey,
);
