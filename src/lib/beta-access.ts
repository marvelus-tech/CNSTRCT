import { listBusinessesForUser, isBetaAllowlistedInDb, isOnWaitlist } from "./store";
import type { User } from "./types";

export const BETA_PRIVATE_ERROR =
  "Private beta is invite-only right now. Join the waitlist and we will email you when a spot opens.";

export const BETA_PRIVATE_CODE = "beta_private" as const;

export function normalizeBetaEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** When false, triage and construct stay open (local demo, pre-launch). */
export function betaGatingEnabled(): boolean {
  return process.env.BETA_GATING_ENABLED === "true";
}

function allowlistFromEnv(): Set<string> {
  const raw = process.env.BETA_ALLOWLIST_EMAILS?.trim() ?? "";
  if (!raw) return new Set();
  return new Set(
    raw
      .split(/[,;\s]+/)
      .map((part) => normalizeBetaEmail(part))
      .filter(Boolean),
  );
}

export async function isOnBetaAllowlist(email: string): Promise<boolean> {
  const normalized = normalizeBetaEmail(email);
  if (!normalized) return false;
  if (allowlistFromEnv().has(normalized)) return true;
  return await isBetaAllowlistedInDb(normalized);
}

export type BetaGateContext = {
  onWaitlist: boolean;
  hasBusinesses: boolean;
};

/** Non-null when a signed-in user must not start new triage or construct. */
export async function betaGateForUser(user: User | null): Promise<BetaGateContext | null> {
  if (!user || !betaGatingEnabled()) return null;
  if (await isOnBetaAllowlist(user.email)) return null;
  const businesses = await listBusinessesForUser(user.id);
  const onWaitlist = await isOnWaitlist(user.email);
  return { onWaitlist, hasBusinesses: businesses.length > 0 };
}

export async function assertBetaConstructAccess(user: User): Promise<{ ok: true } | { ok: false; error: string; code: string }> {
  const gate = await betaGateForUser(user);
  if (!gate) return { ok: true };
  return { ok: false, error: BETA_PRIVATE_ERROR, code: BETA_PRIVATE_CODE };
}