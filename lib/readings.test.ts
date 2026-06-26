import { test } from "node:test";
import assert from "node:assert/strict";
import {
  averageOfActive,
  sensorsFromReading,
  relativeTime,
  type SensorView,
} from "./readings.ts";
import type { Reading } from "./supabase.ts";

const baseReading: Reading = {
  id: 1,
  created_at: "2026-06-26T12:00:00.000Z",
  sensor_1_pct: 42,
  sensor_2_pct: 38,
  sensor_3_pct: 0,
  sensor_1_active: true,
  sensor_2_active: true,
  sensor_3_active: false,
};

test("average excludes inactive sensors", () => {
  const sensors = sensorsFromReading(baseReading);
  // (42 + 38) / 2 = 40; sensor 3 (offline, 0%) is excluded.
  assert.equal(averageOfActive(sensors), 40);
});

test("average is null when no sensors active", () => {
  const sensors: SensorView[] = [
    { id: 1, pct: 50, active: false },
    { id: 2, pct: 50, active: false },
  ];
  assert.equal(averageOfActive(sensors), null);
});

test("average rounds to a whole percent", () => {
  const sensors: SensorView[] = [
    { id: 1, pct: 41, active: true },
    { id: 2, pct: 42, active: true },
  ];
  assert.equal(averageOfActive(sensors), 42); // 41.5 -> 42
});

test("relativeTime formats minutes and hours", () => {
  const now = new Date("2026-06-26T12:05:00.000Z");
  assert.equal(relativeTime("2026-06-26T12:00:00.000Z", now), "5 min ago");
  assert.equal(relativeTime("2026-06-26T10:05:00.000Z", now), "2 hours ago");
});
