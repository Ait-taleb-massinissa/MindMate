import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/src/config';

let supabase: SupabaseClient | null = null;

export const getSupabase = (): SupabaseClient => {
  if (!supabase) {
    if (!SUPABASE_URL.startsWith('https://')) {
      console.warn('Supabase not configured. Using local storage fallback.');
    }
    supabase = createClient(SUPABASE_URL || 'https://placeholder.supabase.co', SUPABASE_ANON_KEY || 'placeholder', {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
      },
    });
  }
  return supabase;
};

export const isConfigured = () => {
  return SUPABASE_URL.startsWith('https://');
};
