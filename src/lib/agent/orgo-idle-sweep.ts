import { orgoConfigured } from "./adapters";
import { isProtectedOrgoComputerName, orgoIdleSuspendDecision, suspendOrgoDeskIfIdle } from "./orgo-idle";
import { orgo } from "./orgo";
import { lastBusinessDeskActivityAt, listBusinessesWithOrgoComputer } from "../store";

export type OrgoIdleSweepResult = {
  scanned: number;
  suspended: number;
  skipped: { businessId: string; reason: string }[];
};

/** Cron hook: stop Orgo computers idle past the policy threshold. */
export async function runOrgoIdleSuspendPass(now = Date.now()) {
  const result: OrgoIdleSweepResult = { scanned: 0, suspended: 0, skipped: [] };
  if (!orgoConfigured()) return result;

  const businesses = await listBusinessesWithOrgoComputer();
  for (const business of businesses) {
    const computerId = business.orgoComputerId;
    if (!computerId) continue;
    result.scanned += 1;
    const lastActivityAt = await lastBusinessDeskActivityAt(business.id);
    const decision = orgoIdleSuspendDecision({
      computerId,
      lastActivityAt,
      now,
    });
    if (decision.action !== "suspend") {
      result.skipped.push({ businessId: business.id, reason: decision.reason });
      continue;
    }
    let computerName: string | undefined;
    try {
      const info = await orgo.getComputer(computerId);
      computerName = info.name;
      const status = (info.status ?? "").toLowerCase();
      if (status === "stopped" || status === "paused" || status === "suspended") {
        result.skipped.push({ businessId: business.id, reason: "already_stopped" });
        continue;
      }
    } catch {
      result.skipped.push({ businessId: business.id, reason: "computer_lookup_failed" });
      continue;
    }
    const out = await suspendOrgoDeskIfIdle(decision, { computerName });
    if (out.ok) result.suspended += 1;
    else result.skipped.push({ businessId: business.id, reason: out.skipped ?? "suspend_failed" });
  }
  return result;
}