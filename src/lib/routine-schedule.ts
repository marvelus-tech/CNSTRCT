/** Owner-facing cadence copy for external routines cron (Hobby uses cron-job.org). */
export const ROUTINES_CRON_HELPER =
  "Automatic runs check about every 15 minutes when something is due.";

export type RoutineScheduleSpec =
  | { kind: "dailyAt"; hour: number; minute: number }
  | { kind: "weekdaysAt"; hour: number; minute: number; weekdays: number[] }
  | { kind: "interval"; intervalMs: number };

/** @deprecated Prefer per-routine scheduleLabel from blueprint. */
export const ROUTINE_SCHEDULE_HONEST_LABEL = "About every 24 hours when scheduled";

type ZonedParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: number;
};

const WEEKDAY: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
};

export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone.trim()) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function normalizeTimeZone(timeZone: string | undefined | null): string {
  const tz = (timeZone ?? "").trim();
  return isValidTimeZone(tz) ? tz : "UTC";
}

function zonedParts(utcMs: number, timeZone: string): ZonedParts {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  });
  const pick = Object.fromEntries(fmt.formatToParts(new Date(utcMs)).map((p) => [p.type, p.value]));
  const weekday = WEEKDAY[pick.weekday ?? "Sun"] ?? 7;
  return {
    year: Number(pick.year),
    month: Number(pick.month),
    day: Number(pick.day),
    hour: Number(pick.hour),
    minute: Number(pick.minute),
    weekday,
  };
}

/** Map local wall time in `timeZone` to UTC epoch ms (DST-safe enough for routine slots). */
export function wallTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): number {
  let utc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = zonedParts(utc, timeZone);
    const want = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
    const have = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, 0, 0);
    const delta = want - have;
    if (delta === 0) return utc;
    utc += delta;
  }
  return utc;
}

export function parseScheduleSpec(raw: string | null | undefined): RoutineScheduleSpec | null {
  if (!raw?.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as RoutineScheduleSpec;
    if (!parsed || typeof parsed !== "object" || !("kind" in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function serializeScheduleSpec(spec: RoutineScheduleSpec): string {
  return JSON.stringify(spec);
}

export function effectiveScheduleSpec(
  routine: { scheduleSpec: RoutineScheduleSpec | null; intervalMs: number },
): RoutineScheduleSpec {
  return routine.scheduleSpec ?? { kind: "interval", intervalMs: routine.intervalMs };
}

function dayMatches(spec: Extract<RoutineScheduleSpec, { kind: "weekdaysAt" }>, weekday: number) {
  return spec.weekdays.includes(weekday);
}

function nextCalendarDay(parts: ZonedParts, timeZone: string): ZonedParts {
  const noon = wallTimeToUtc(parts.year, parts.month, parts.day, 12, 0, timeZone);
  return zonedParts(noon + 86_400_000, timeZone);
}

export function computeNextRunAt(spec: RoutineScheduleSpec | null | undefined, timeZone: string, fromMs: number): number {
  const tz = normalizeTimeZone(timeZone);
  const resolved = spec ?? { kind: "interval" as const, intervalMs: 86_400_000 };
  if (resolved.kind === "interval") {
    return fromMs + resolved.intervalMs;
  }

  const targetHour = resolved.hour;
  const targetMinute = resolved.minute;
  let cursor = zonedParts(fromMs, tz);

  for (let guard = 0; guard < 370; guard += 1) {
    if (
      resolved.kind === "dailyAt" ||
      (resolved.kind === "weekdaysAt" && dayMatches(resolved, cursor.weekday))
    ) {
      const candidate = wallTimeToUtc(cursor.year, cursor.month, cursor.day, targetHour, targetMinute, tz);
      if (candidate > fromMs) return candidate;
    }
    cursor = nextCalendarDay(cursor, tz);
  }

  return fromMs + 24 * 60 * 60 * 1000;
}

export function formatNextRunLabel(nextRunAt: number | null, timeZone: string): string {
  if (nextRunAt == null) return "";
  const tz = normalizeTimeZone(timeZone);
  const date = new Date(nextRunAt);
  return date.toLocaleString(undefined, {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

type RoutineScheduleInput = {
  scheduleLabel: string;
  scheduleSpec: RoutineScheduleSpec | null;
  intervalMs: number;
  nextRunAt: number | null;
  enabled: boolean;
};

/** Owner-facing one-liner: wall-clock intent, external cron checker, next run. */
export function routineScheduleSubline(routine: RoutineScheduleInput, timeZone: string): string {
  const spec = effectiveScheduleSpec(routine);
  const tz = normalizeTimeZone(timeZone);
  const parts: string[] = [];
  if (spec.kind === "interval") {
    parts.push(ROUTINE_SCHEDULE_HONEST_LABEL);
  } else {
    parts.push(`${routine.scheduleLabel} (${tz})`);
  }
  parts.push(ROUTINES_CRON_HELPER);
  if (routine.enabled && routine.nextRunAt) {
    parts.push(`Next ${formatNextRunLabel(routine.nextRunAt, tz)}`);
  }
  if (!routine.enabled) parts.push("Off");
  return parts.join(" · ");
}