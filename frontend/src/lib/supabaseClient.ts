import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail loudly and early rather than letting every downstream call throw a
  // cryptic network error — this is the #1 support ticket for misconfigured
  // deployments, so we make the cause obvious in the console immediately.
  // eslint-disable-next-line no-console
  console.error(
    '[supabaseClient] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
      'Copy .env.example to .env.local and fill in your Supabase project values.'
  );
}

/**
 * Single shared Supabase client for the whole app.
 *
 * Security notes:
 * - Only the public "anon" key is ever used in the browser. Every table
 *   this key can touch is protected by Row-Level Security (see
 *   database/002_rls_policies.sql) — the anon key alone grants no access.
 * - Session tokens are persisted by supabase-js in localStorage by default,
 *   scoped to short-lived JWTs with automatic refresh; there is no
 *   long-lived plaintext credential stored anywhere on the client.
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
