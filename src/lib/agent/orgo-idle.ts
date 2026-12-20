/** Orgo desk suspend-after-idle policy and live stop wiring. */

import { orgo } from "./orgo";

export const ORGO_IDLE_SUSPEND_MINUTES = 45;

/** Archived Orgo computers that must never be stopped or deleted by automation. */
export const PROTECTED_ORGO_COMPUTER_NAMES = new Set(["penlopi"]);

export function isProtectedOrgoComputerName(name: string | null | undefined) {
  if (!name) return false;
  return PROTECTED_ORGO_COMPUTER_NAMES.has(name.trim().toLowerCase());
}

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

export type SuspendOrgoOptions = {
  computerName?: string | null;
  client?: Pick<typeof orgo, "stop" | "getComputer">;
};

/**
 * Calls Orgo stop when idle policy says so. Skips protected archived computers (Penlopi).
 */
export async function suspendOrgoDeskIfIdle(
  decision: OrgoIdleDecision,
  options: SuspendOrgoOptions = {},
): Promise<{ ok: boolean; skipped: string | null }> {
  if (decision.action !== "suspend") return { ok: true, skipped: decision.reason };
  if (isProtectedOrgoComputerName(options.computerName)) {
    return { ok: false, skipped: "protected_computer" };
  }
  if (!process.env.ORGO_API_KEY) {
    return { ok: false, skipped: "orgo_not_configured" };
  }
  const client = options.client ?? orgo;
  try {
    if (options.computerName == null) {
      const info = await client.getComputer(decision.computerId);
      if (isProtectedOrgoComputerName(info.name)) {
        return { ok: false, skipped: "protected_computer" };
      }
    }
    await client.stop(decision.computerId);
    return { ok: true, skipped: null };
  } catch {
    return { ok: false, skipped: "orgo_stop_failed" };
  }
}