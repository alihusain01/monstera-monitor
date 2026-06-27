import { test } from "node:test";
import assert from "node:assert/strict";
import {
  averageOfActive,
  sensorsFromReading,
  relativeTime,
  estimateDaysUntilDry,
  formatWatering,
  type SensorView,
  type Point,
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

const DAY = 86_400_000;

test("estimateDaysUntilDry extrapolates a linear dry-down", () => {
  // 60% dropping 10%/day → from 60 to threshold 30 is 3 days.
  const pts: Point[] = [
    { t: 0, avg: 60 },
    { t: DAY, avg: 50 },
    { t: 2 * DAY, avg: 40 },
    { t: 3 * DAY, avg: 30 },
  ];
  // latest point is exactly at threshold → water now.
  assert.equal(estimateDaysUntilDry(pts), 0);
  // ending above threshold: 60→40 over 2 days (10%/day), 10 left → 1 day.
  const pts2 = pts.slice(0, 3);
  assert.ok(Math.abs((estimateDaysUntilDry(pts2) as number) - 1) < 0.001);
});

test("estimateDaysUntilDry returns null when not drying", () => {
  const flat: Point[] = [
    { t: 0, avg: 55 },
    { t: DAY, avg: 56 },
    { t: 2 * DAY, avg: 55 },
  ];
  assert.equal(estimateDaysUntilDry(flat), null);
  assert.equal(estimateDaysUntilDry([{ t: 0, avg: 55 }]), null); // too few points
});

test("formatWatering renders the estimate", () => {
  assert.equal(formatWatering(null), "—");
  assert.equal(formatWatering(0), "Water now");
  assert.equal(formatWatering(0.5), "< 1 day");
  assert.equal(formatWatering(3.25), "~3.3 days");
  assert.equal(formatWatering(14.6), "~15 days");
});
