import { createClient, SupabaseClient } from '@supabase/supabase-js';

const getEnv = (key: string): string => {
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
      const val = (import.meta as any).env[key];
      if (typeof val === 'string' && val.trim().length > 0) {
        return val;
      }
    }
  } catch {
    // ignore
  }
  try {
    const globalProcess = (globalThis as any).process;
    if (globalProcess && globalProcess.env) {
      return globalProcess.env[key] ?? '';
    }
  } catch {
    // ignore
  }
  return '';
};

const supabaseUrl = getEnv('VITE_SUPABASE_URL');
const supabaseAnonKey = getEnv('VITE_SUPABASE_ANON_KEY');

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('placeholder')) {
  console.warn(
    '[Ethospace Supabase] VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not configured in environment variables. Supabase features will operate in safe fallback mode until configured.'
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
