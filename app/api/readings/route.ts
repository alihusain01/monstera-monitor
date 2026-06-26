import { NextResponse } from "next/server";
import { readClient, serviceClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type SensorInput = { id: number; moisture: number; active: boolean };

// Parse and validate the request body into a row insert. Returns an error
// message string on invalid input.
function parseBody(body: unknown):
  | { ok: true; row: Record<string, number | boolean | null> }
  | { ok: false; error: string } {
  if (typeof body !== "object" || body === null || !("sensors" in body)) {
    return { ok: false, error: "Body must be an object with a `sensors` array." };
  }
  const sensors = (body as { sensors: unknown }).sensors;
  if (!Array.isArray(sensors) || sensors.length === 0) {
    return { ok: false, error: "`sensors` must be a non-empty array." };
  }

  const row: Record<string, number | boolean | null> = {
    sensor_1_pct: null,
    sensor_2_pct: null,
    sensor_3_pct: null,
    sensor_1_active: false,
    sensor_2_active: false,
    sensor_3_active: false,
  };

  for (const raw of sensors) {
    const s = raw as Partial<SensorInput>;
    if (![1, 2, 3].includes(s.id as number)) {
      return { ok: false, error: `Sensor id must be 1, 2 or 3 (got ${s.id}).` };
    }
    if (typeof s.moisture !== "number" || !Number.isFinite(s.moisture)) {
      return { ok: false, error: `Sensor ${s.id}: moisture must be a number.` };
    }
    if (typeof s.active !== "boolean") {
      return { ok: false, error: `Sensor ${s.id}: active must be a boolean.` };
    }
    // Clamp to 0-100 and round, mirroring the Arduino's percentage.
    const pct = Math.min(100, Math.max(0, Math.round(s.moisture)));
    row[`sensor_${s.id}_pct`] = pct;
    row[`sensor_${s.id}_active`] = s.active;
  }

  return { ok: true, row };
}

// POST /api/readings — Arduino ingest. Protected by the INGEST_API_KEY secret.
export async function POST(request: Request) {
  const secret = process.env.INGEST_API_KEY;
  if (!secret) {
    return NextResponse.json(
      { error: "Server missing INGEST_API_KEY." },
      { status: 500 },
    );
  }
  if (request.headers.get("x-api-key") !== secret) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = parseBody(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const { error } = await serviceClient().from("readings").insert(parsed.row);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } catch (e) {
    // e.g. Supabase env vars not configured (see .env.local.example).
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

// GET /api/readings — latest row, for debugging. (Dashboard reads Supabase directly.)
export async function GET() {
  const { data, error } = await readClient()
    .from("readings")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ reading: data ?? null });
}
