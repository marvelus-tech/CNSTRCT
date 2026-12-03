import { customerDestroyError } from "./customer-provisioning-copy";
import { deprovisionOrgoForBusiness } from "./deprovision-orgo";
import { deprovisionBusinessConnections } from "./connections";
import { orgoWorkspaceName } from "./orgo";
import { deleteBusinessForUser, getBusiness } from "../store";

const SAFE_COMPUTER_ID = /^[A-Za-z0-9_-]+$/;

/** Legacy helper used by tests; does not scope to a business workspace. */
export async function cleanupOrgoComputers(ids: string[]): Promise<{ ok: true } | { ok: false; error: string; remaining: string[] }> {
  if (ids.length === 0) return { ok: true };
  if (ids.some((id) => !SAFE_COMPUTER_ID.test(id))) {
    return { ok: false, error: customerDestroyError("unsafe_computer_id"), remaining: ids };
  }
  if (!process.env.ORGO_API_KEY) {
    return {
      ok: false,
      error: customerDestroyError("missing_orgo_key"),
      remaining: ids,
    };
  }
  const { orgo } = await import("./orgo");
  const { OrgoError } = await import("./orgo");
  const remaining = [...ids];
  for (const id of ids) {
    try {
      await orgo.deleteComputer(id);
      remaining.splice(remaining.indexOf(id), 1);
    } catch (error) {
      if (error instanceof OrgoError && error.status === 404) {
        remaining.splice(remaining.indexOf(id), 1);
        continue;
      }
      const detail = error instanceof Error ? error.message : "Orgo cleanup failed";
      console.error("[cleanupOrgoComputers] Orgo deleteComputer failed", { id, detail });
      return {
        ok: false,
        error: customerDestroyError("legacy_orgo"),
        remaining,
      };
    }
  }
  return { ok: true };
}

export async function resetBusiness(userId: string, businessId: string) {
  const business = await getBusiness(businessId);
  if (!business || business.userId !== userId) {
    return { ok: false as const, error: customerDestroyError("not_found"), computerIds: [] as string[] };
  }
  const orgoCleanup = await deprovisionOrgoForBusiness(businessId);
  const composioCleanup = await deprovisionBusinessConnections(businessId);
  if (!composioCleanup.ok) {
    console.error("[resetBusiness] composio deprovision failed", composioCleanup.error);
    return {
      ok: false as const,
      error: customerDestroyError("composio"),
      computerIds: orgoCleanup.computerIds,
    };
  }
  const agentIds = await deleteBusinessForUser(userId, businessId);
  if (!agentIds) return { ok: false as const, error: customerDestroyError("not_found"), computerIds: [] as string[] };
  return {
    ok: true as const,
    agentIds,
    computerIds: orgoCleanup.computerIds,
    orgoWarnings: orgoCleanup.warnings,
  };
}

export function expectedWorkspaceName(businessId: string) {
  return orgoWorkspaceName(businessId);
}