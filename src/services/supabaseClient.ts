import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Ethospace Supabase] VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not fully configured in environment variables. Supabase features will operate in safe fallback mode until configured.'
  );
}

export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl.trim() &&
      supabaseAnonKey.trim() &&
      !supabaseUrl.includes('placeholder')
  );
}
