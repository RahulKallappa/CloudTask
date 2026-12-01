import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const hasValidUrl =
  Boolean(supabaseUrl) &&
  !supabaseUrl.includes('your-project-id.supabase.co') &&
  /^https?:\/\//i.test(supabaseUrl);

const hasValidKey =
  Boolean(supabaseAnonKey) &&
  !supabaseAnonKey.includes('your-public-anon-key-here');

export const isSupabaseConfigured = hasValidUrl && hasValidKey;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
