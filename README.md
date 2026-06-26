# Monstera Monitor

A soil-moisture dashboard for a Monstera deliciosa. Three capacitive sensors on
an Arduino UNO R4 WiFi POST their readings every 5 minutes to a Next.js app
(deployed on Vercel), which stores them in Supabase and shows the **average soil
moisture** plus each **sensor's health status**.

Data path: **Arduino → `/api/readings` (protected) → Supabase → dashboard**.

## Stack
- **Next.js 15** (App Router) + TypeScript, deployed on **Vercel**
- **Supabase** (Postgres) for storage — one project with **`dev` and `prod` schemas**
- **Tailwind** styled to the **Canopy** design system (`design/`)

## Local development

```bash
npm install
cp .env.local.example .env.local   # then fill in your DEV Supabase values
npm run dev                        # http://localhost:3000
npm test                           # unit tests (pinned to the dev DB)
```

`npm run dev` and `npm test` pin `APP_ENV=development`, so local work can never
touch the prod database.

## Dev / prod database switch
Both environments live in **one Supabase project** as two schemas — `dev` and
`prod`. The active schema is chosen by **one explicit variable, `APP_ENV`**
(`development` | `production`), resolved in `lib/config.ts`:

- **Unset → development** → `dev` schema (default safe). You only reach `prod` by
  explicitly setting `APP_ENV=production`.
- `APP_ENV=production` is honored **only in a real production build**
  (`NODE_ENV=production`); under `next dev` it throws instead of touching `prod`.
- The dashboard shows a red **DEV** badge whenever it's pointed at the `dev` schema.

Both schemas share the same `SUPABASE_*` credentials — see `.env.local.example`.

## Supabase setup (one project)
1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql) — it
   creates the `dev` and `prod` schemas (each with a `readings` table) and
   exposes them to the API.
3. From **Project Settings → API**, copy the **Project URL**, **anon** key, and
   **service_role** key into `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`.

## Vercel deployment
1. Push this repo to GitHub and **Import** it into Vercel (root directory).
2. In **Project Settings → Environment Variables** (Production), set:
   - `APP_ENV=production`
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `INGEST_API_KEY` — a long random secret (`openssl rand -hex 24`)
3. Deploy. The Vercel URL is what the Arduino posts to.

## Ingest API — `POST /api/readings`
Protected by the `x-api-key` header (must equal `INGEST_API_KEY`).

```bash
curl -X POST https://<your-app>.vercel.app/api/readings \
  -H 'content-type: application/json' \
  -H 'x-api-key: <INGEST_API_KEY>' \
  -d '{"sensors":[
        {"id":1,"moisture":42,"active":true},
        {"id":2,"moisture":38,"active":true},
        {"id":3,"moisture":0,"active":false}]}'
# -> 201; dashboard shows avg 40% (active sensors only), sensor 3 Offline
```

`GET /api/readings` returns the latest row (handy for debugging).

The displayed **average is the mean of the active sensors only**, so a
disconnected sensor doesn't drag the reading down.

## Arduino
The sketch (UNO R4 WiFi) reads sensors on A5/A4/A3 and POSTs every 5 minutes.
It's kept local (not committed). Fill in its `arduino_secrets.h`:

```c
#define SECRET_SSID        "your-wifi-name"        // 2.4GHz only
#define SECRET_PASS        "your-wifi-password"
#define SECRET_SERVER_HOST "your-app.vercel.app"   // no scheme, no path
#define SECRET_INGEST_KEY  "your-long-random-ingest-secret"  // == INGEST_API_KEY
```

Requires the **ArduinoHttpClient** library. A sensor is reported `active:false`
when its raw reading sits at the rails (disconnected / unpowered).

> **Secrets note:** `arduino_secrets.h` is committed with placeholders. Avoid
> committing your real Wi-Fi password — keep your filled-in copy local.

## Design system
The **Canopy** design system lives in `design/` (see `design/README.md`). Tokens
are in `tailwind.config.ts` / `app/globals.css`; the signature fenestration motif
is ported into `components/Fenestration.tsx`.

## Not yet built (v1 scope)
Historical trend chart, dashboard authentication, multi-plant support,
calibration UI, and alerts. The schema stores every timestamped reading, so a
trend chart can be added later without a migration.
