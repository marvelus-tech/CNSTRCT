/** Orgo desk suspend-after-idle policy (groundwork; full cron wiring optional). */

export const ORGO_IDLE_SUSPEND_MINUTES = 45;

export type OrgoIdleDecision =
  | { action: "noop"; reason: string }
  | { action: "suspend"; computerId: string; idleMinutes: number };

export function orgoIdleSuspendDecision(input: {
  computerId: string | null;
  lastActivityAt: number | null;
  now?: number;
  idleMinutes?: number;
}): OrgoIdleDecision {
  const threshold = input.idleMinutes ?? ORGO_IDLE_SUSPEND_MINUTES;
  if (!input.computerId) return { action: "noop", reason: "no_computer" };
  if (input.lastActivityAt == null) return { action: "noop", reason: "no_activity_timestamp" };
  const now = input.now ?? Date.now();
  const idleMs = now - input.lastActivityAt;
  const idleMin = idleMs / 60_000;
  if (idleMin < threshold) return { action: "noop", reason: "still_active" };
  return { action: "suspend", computerId: input.computerId, idleMinutes: Math.floor(idleMin) };
}

/**
 * Calls Orgo stop/suspend when idle policy says so.
 * TODO: Orgo public API documents resume/start; add official suspend/stop when endpoint is stable.
 */
export async function suspendOrgoDeskIfIdle(decision: OrgoIdleDecision): Promise<{ ok: boolean; skipped: string | null }> {
  if (decision.action !== "suspend") return { ok: true, skipped: decision.reason };
  // Stub until operator cron and Orgo suspend endpoint are wired.
  return { ok: false, skipped: "orgo_suspend_not_wired" };
}