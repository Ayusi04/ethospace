import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

let client: SupabaseClient | undefined;

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error('Supabase URL and publishable key are not configured.');
  }

  client ??= createClient(supabaseUrl, supabasePublishableKey);
  return client;
}

export type SupabaseConnectionCheck =
  | { ok: true; status: number }
  | {
      ok: false;
      reason: 'missing-configuration' | 'http-error' | 'network-error';
      status?: number;
    };

export async function verifySupabaseConnection(): Promise<SupabaseConnectionCheck> {
  if (!supabaseUrl || !supabasePublishableKey) {
    return { ok: false, reason: 'missing-configuration' };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(
      `${supabaseUrl.replace(/\/$/, '')}/auth/v1/health`,
      {
        headers: { apikey: supabasePublishableKey },
        signal: controller.signal,
        cache: 'no-store',
      }
    );

    return response.ok
      ? { ok: true, status: response.status }
      : { ok: false, reason: 'http-error', status: response.status };
  } catch {
    return { ok: false, reason: 'network-error' };
  } finally {
    window.clearTimeout(timeout);
  }
}
