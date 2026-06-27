import type { Reading } from "./supabase";

export type SensorView = {
  id: number;
  pct: number | null;
  active: boolean;
};

export type DashboardView = {
  sensors: SensorView[];
  /** Mean of active sensors' percentages, or null when none are active. */
  average: number | null;
  updatedAt: string;
};

// Flatten a wide `readings` row into per-sensor views.
export function sensorsFromReading(reading: Reading): SensorView[] {
  return [1, 2, 3].map((id) => ({
    id,
    pct: reading[`sensor_${id}_pct` as keyof Reading] as number | null,
    active: reading[`sensor_${id}_active` as keyof Reading] as boolean,
  }));
}

// Average is computed from active sensors only, so a dead sensor's reading
// doesn't drag the displayed value down.
export function averageOfActive(sensors: SensorView[]): number | null {
  const live = sensors.filter((s) => s.active && s.pct !== null);
  if (live.length === 0) return null;
  const sum = live.reduce((acc, s) => acc + (s.pct as number), 0);
  return Math.round(sum / live.length);
}

export function toDashboardView(reading: Reading): DashboardView {
  const sensors = sensorsFromReading(reading);
  return {
    sensors,
    average: averageOfActive(sensors),
    updatedAt: reading.created_at,
  };
}

// Below this, the plant is considered thirsty / due for watering.
export const THIRSTY_THRESHOLD = 30;

export type Point = { t: number; avg: number };

// Per-reading average-of-active, as time-series points. `readings` ascending.
export function historyPoints(readings: Reading[]): Point[] {
  const points: Point[] = [];
  for (const r of readings) {
    const avg = averageOfActive(sensorsFromReading(r));
    if (avg !== null) points.push({ t: new Date(r.created_at).getTime(), avg });
  }
  return points;
}

// Estimate days until the plant hits THIRSTY_THRESHOLD, from the recent drying
// trend (least-squares slope of avg vs. time). Returns 0 if already thirsty,
// null if there isn't enough data or it isn't meaningfully drying.
// ponytail: linear extrapolation — fine for a slow, near-linear dry-down; if
// watering cycles need real curve-fitting, swap in a decay model here.
export function estimateDaysUntilDry(
  points: Point[],
  threshold = THIRSTY_THRESHOLD,
): number | null {
  if (points.length < 3) return null;
  const t0 = points[0].t;
  const xs = points.map((p) => (p.t - t0) / 86_400_000); // days
  const ys = points.map((p) => p.avg);
  const n = xs.length;
  const sx = xs.reduce((a, b) => a + b, 0);
  const sy = ys.reduce((a, b) => a + b, 0);
  const sxx = xs.reduce((a, x) => a + x * x, 0);
  const sxy = xs.reduce((a, x, i) => a + x * ys[i], 0);
  const denom = n * sxx - sx * sx;
  if (denom === 0) return null;
  const slope = (n * sxy - sx * sy) / denom; // %/day, negative when drying

  const latest = ys[ys.length - 1];
  if (latest <= threshold) return 0; // already thirsty → water now
  if (slope >= -0.1) return null; // flat or getting wetter → no estimate
  return (latest - threshold) / -slope;
}

// "Water now" / "~3.2 days" / "—" for the watering estimate.
export function formatWatering(days: number | null): string {
  if (days === null) return "—";
  if (days <= 0) return "Water now";
  if (days < 1) return "< 1 day";
  if (days < 10) return `~${days.toFixed(1)} days`;
  return `~${Math.round(days)} days`;
}

// "3 min ago", "2 hours ago", etc.
export function relativeTime(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
