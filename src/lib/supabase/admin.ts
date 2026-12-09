import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/config";

let cached: SupabaseClient | null = null;

/**
 * Service-role client. All data access goes through server code with this client;
 * tables have RLS on and no client policies, so the browser can never read them directly.
 */
export function db(): SupabaseClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;
  if (!cached) {
    cached = createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return cached;
}
