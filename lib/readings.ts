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
