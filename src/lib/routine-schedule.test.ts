import assert from "node:assert/strict";
import test from "node:test";

import {
  computeNextRunAt,
  formatNextRunLabel,
  isValidTimeZone,
  normalizeTimeZone,
  routineScheduleSubline,
  wallTimeToUtc,
} from "./routine-schedule";

test("normalizeTimeZone falls back for invalid zones", () => {
  assert.equal(normalizeTimeZone("Australia/Melbourne"), "Australia/Melbourne");
  assert.equal(normalizeTimeZone("Not/A_Real_Zone"), "UTC");
  assert.equal(isValidTimeZone("Europe/London"), true);
});

test("computeNextRunAt picks next weekday morning in Melbourne", () => {
  const spec = { kind: "weekdaysAt" as const, hour: 8, minute: 0, weekdays: [1, 2, 3, 4, 5] };
  const friday8 = wallTimeToUtc(2026, 12, 4, 8, 0, "Australia/Melbourne");
  const from = friday8 - 60_000;
  const next = computeNextRunAt(spec, "Australia/Melbourne", from);
  assert.equal(next, friday8);
});

test("computeNextRunAt interval spec", () => {
  const next = computeNextRunAt({ kind: "interval", intervalMs: 86_400_000 }, "UTC", 1_000);
  assert.equal(next, 86_401_000);
});

test("formatNextRunLabel is non-empty for a future timestamp", () => {
  const label = formatNextRunLabel(Date.now() + 86_400_000, "Australia/Melbourne");
  assert.ok(label.length > 3);
});

test("routineScheduleSubline mentions external cron checker", () => {
  const line = routineScheduleSubline(
    {
      scheduleLabel: "Weekdays at 8:00",
      scheduleSpec: { kind: "weekdaysAt", hour: 8, minute: 0, weekdays: [1, 2, 3, 4, 5] },
      intervalMs: 86_400_000,
      nextRunAt: Date.now() + 3_600_000,
      enabled: true,
    },
    "Australia/Melbourne",
  );
  assert.match(line, /15 minutes/i);
  assert.match(line, /Weekdays at 8:00/);
});