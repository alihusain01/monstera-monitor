import { createClient } from "@supabase/supabase-js";
import { resolveDbConfig } from "./config";

// A single `readings` row (see supabase/schema.sql).
export type Reading = {
  id: number;
  created_at: string;
  sensor_1_pct: number | null;
  sensor_2_pct: number | null;
  sensor_3_pct: number | null;
  sensor_1_active: boolean;
  sensor_2_active: boolean;
  sensor_3_active: boolean;
};

/**
 * Read-only client (anon key) for the dashboard. Server-side only — bound to the
 * dev/prod schema resolved by APP_ENV.
 */
export function readClient() {
  const { url, anonKey, schema } = resolveDbConfig();
  return createClient(url, anonKey, {
    auth: { persistSession: false },
    db: { schema },
  });
}

/**
 * Service-role client for ingest writes. NEVER import into client components —
 * the service-role key bypasses RLS and must stay on the server.
 */
export function serviceClient() {
  const { url, serviceRoleKey, schema } = resolveDbConfig();
  if (!serviceRoleKey) {
    throw new Error(
      "Missing required environment variable SUPABASE_SERVICE_ROLE_KEY. See .env.local.example.",
    );
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
    db: { schema },
  });
}
