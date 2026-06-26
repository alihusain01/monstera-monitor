import Pill from "./Pill";
import type { SensorView } from "@/lib/readings";

// One soil-moisture sensor: its number, reading, and health status.
export default function SensorCard({ sensor }: { sensor: SensorView }) {
  const { id, pct, active } = sensor;
  return (
    <div className="flex flex-col gap-4 rounded-canopy-lg border border-hairline bg-paper-2 p-6">
      <div className="flex items-center justify-between">
        <span className="eyebrow text-meta">Sensor {id}</span>
        <Pill variant={active ? "healthy" : "offline"}>
          {active ? "Active" : "Offline"}
        </Pill>
      </div>
      <div className="font-display text-5xl font-extrabold tracking-[-0.02em] text-ink">
        {active && pct !== null ? `${pct}%` : "—"}
      </div>
      <span className="font-mono text-[11px] text-faint">
        {active ? "soil moisture" : "no signal"}
      </span>
    </div>
  );
}
