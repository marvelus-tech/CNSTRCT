import type { WorkspacePin } from "@/lib/workspace-pins-types";

export function pinsLatestMtime(pins: WorkspacePin[]) {
  return pins.reduce<number | null>((max, pin) => {
    if (pin.updatedAt == null) return max;
    if (max == null || pin.updatedAt > max) return pin.updatedAt;
    return max;
  }, null);
}

const PINS_VISITED_KEY = "cnstrct.workspace.pins-visited.v1";

export function pinsVisitedStorageKey(businessId: string) {
  return `${PINS_VISITED_KEY}:${businessId}`;
}

/** Client-only badge: unseen pin updates since last Pins tab visit. */
export function pinsUnseenCount(businessId: string, pins: WorkspacePin[]): number | null {
  if (typeof window === "undefined") return null;
  const latest = pinsLatestMtime(pins);
  if (latest == null) return null;
  const raw = window.localStorage.getItem(pinsVisitedStorageKey(businessId));
  const lastSeen = raw ? Number(raw) : 0;
  if (!Number.isFinite(lastSeen) || latest > lastSeen) return pins.length > 0 ? pins.length : null;
  return null;
}