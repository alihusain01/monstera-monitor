import AverageMoisture from "@/components/AverageMoisture";
import SensorCard from "@/components/SensorCard";
import { readClient, type Reading } from "@/lib/supabase";
import { isDevTarget } from "@/lib/config";
import { toDashboardView } from "@/lib/readings";

// Always reflect fresh data — the dashboard reads the latest reading per load.
export const dynamic = "force-dynamic";

type LoadResult =
  | { status: "ok"; reading: Reading | null }
  | { status: "error"; message: string };

async function loadLatest(): Promise<LoadResult> {
  try {
    const { data, error } = await readClient()
      .from("readings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return { status: "error", message: error.message };
    return { status: "ok", reading: (data as Reading) ?? null };
  } catch (e) {
    return { status: "error", message: (e as Error).message };
  }
}

export default async function DashboardPage() {
  const result = await loadLatest();
  const dev = isDevTarget();

  return (
    <main className="mx-auto max-w-content px-12 py-16">
      <header className="mb-12 flex items-center justify-between border-b-2 border-ink pb-5">
        <h1 className="font-display text-4xl font-extrabold uppercase tracking-[-0.02em] text-ink">
          Monstera<span className="text-sap">.</span>
        </h1>
        <div className="flex items-center gap-3">
          {dev && (
            <span className="inline-flex items-center rounded-pill bg-berry px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-paper">
              Dev
            </span>
          )}
          <span className="eyebrow text-leaf">Soil moisture</span>
        </div>
      </header>

      {result.status === "error" ? (
        <ConfigError message={result.message} />
      ) : result.reading === null ? (
        <EmptyState />
      ) : (
        <Dashboard reading={result.reading} />
      )}
    </main>
  );
}

function Dashboard({ reading }: { reading: Reading }) {
  const view = toDashboardView(reading);
  return (
    <div className="flex flex-col gap-9">
      <AverageMoisture average={view.average} updatedAt={view.updatedAt} />
      <section>
        <h2 className="mb-5 font-display text-2xl font-extrabold uppercase tracking-[-0.01em] text-ink">
          Sensor health
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {view.sensors.map((s) => (
            <SensorCard key={s.id} sensor={s} />
          ))}
        </div>
      </section>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-canopy-lg border border-hairline bg-paper-2 p-12 text-center">
      <p className="eyebrow text-leaf">Waiting for data</p>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">
        No readings yet. Once your Arduino posts to{" "}
        <code className="font-mono text-sm">/api/readings</code>, the latest soil
        moisture and sensor health will appear here.
      </p>
    </div>
  );
}

function ConfigError({ message }: { message: string }) {
  return (
    <div className="rounded-canopy-lg border border-hairline bg-paper-2 p-12">
      <p className="eyebrow text-berry">Not configured</p>
      <p className="mt-4 text-lg text-muted">
        Couldn&apos;t reach the database. Check your Supabase environment
        variables (see <code className="font-mono text-sm">.env.local.example</code>).
      </p>
      <p className="mt-3 font-mono text-[11px] text-faint">{message}</p>
    </div>
  );
}
