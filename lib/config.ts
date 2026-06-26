/**
 * Resolves which database (Postgres schema) the app talks to within the single
 * Supabase project: `dev` or `prod`.
 *
 * The target is chosen by ONE explicit variable, APP_ENV, and is never inferred
 * silently — this is the safeguard against accidentally writing to the prod
 * schema while developing. Both schemas share the same Supabase URL + keys.
 *
 *   - APP_ENV unset            -> development (default safe) -> `dev` schema.
 *   - `npm run dev` / `npm test` pin APP_ENV=development inline (package.json).
 *   - APP_ENV=production is only honoured in a real build/deploy
 *     (NODE_ENV==='production'); under `next dev` it throws instead of
 *     targeting the prod schema.
 */

export type AppEnv = "development" | "production";

export type DbConfig = {
  env: AppEnv;
  schema: "dev" | "prod";
  url: string;
  anonKey: string;
  serviceRoleKey: string;
};

export function resolveAppEnv(): AppEnv {
  const raw = process.env.APP_ENV?.toLowerCase();
  if (raw === "production") return "production";
  if (raw && raw !== "development") {
    throw new Error(
      `Invalid APP_ENV="${process.env.APP_ENV}". Use "development" or "production".`,
    );
  }
  return "development";
}

export function isDevTarget(): boolean {
  return resolveAppEnv() === "development";
}

function require_(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. See .env.local.example.`,
    );
  }
  return value;
}

export function resolveDbConfig(): DbConfig {
  const env = resolveAppEnv();

  // Guard rail: the prod schema is only reachable from a genuine build/deploy.
  if (env === "production" && process.env.NODE_ENV !== "production") {
    throw new Error(
      "APP_ENV=production is only allowed in a production build/deploy " +
        "(NODE_ENV=production). Refusing to target the prod schema from a dev " +
        "session. Unset APP_ENV to use the dev schema.",
    );
  }

  return {
    env,
    schema: env === "production" ? "prod" : "dev",
    url: require_("SUPABASE_URL", process.env.SUPABASE_URL),
    anonKey: require_("SUPABASE_ANON_KEY", process.env.SUPABASE_ANON_KEY),
    // Only the ingest write path needs this; validated in serviceClient(), not
    // here, so the read-only dashboard works without the service-role secret.
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  };
}
