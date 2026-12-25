import type { ProvisionStatus } from "../types";
import { appendRow, getBusiness, hasAuditKind, listAgents, listRoutines, recordAudit } from "../store";
import { blueprintFor } from "./blueprint";
import { dayZeroOpenerText } from "./day-zero-copy";
import { queueRoutine } from "./scheduler";
import { defaultFlipPack } from "../flip-pack";
import { mirrorWorkspaceSeedsToOrgoComputer } from "./workspace-seeds-orgo";
import { seedWorkspacePins } from "./workspace-seeds";

export const DESK_BOOT_AUDIT_KIND = "desk.boot.v1";

const SCOUT_DAY_ZERO_ROUTINE_NAMES: Record<string, string> = {
  "marketplace-local-flip": "Local flip sweep",
  "marketplace-ship-flip": "Ship flip scan",
  "content-clipping": "Source cycle",
  "liquidation-reseller": "Pallet watch",
  "amazon-influencer": "Creator watch",
  "home-services": "Weekday partner sweep",
};

/** Idempotent boot when a workspace is already ready but day-0 seed never ran (e.g. missed transition). */
export async function ensureWorkspaceBooted(businessId: string) {
  const business = await getBusiness(businessId);
  if (!business || business.provisionStatus !== "ready") return;
  if (await hasAuditKind(businessId, DESK_BOOT_AUDIT_KIND)) return;
  await maybeBootDesk(businessId, { previousStatus: "provisioning", newStatus: "ready" });
}

export async function maybeBootDesk(
  businessId: string,
  input: { previousStatus?: ProvisionStatus; newStatus: ProvisionStatus },
) {
  if (input.newStatus !== "ready" || input.previousStatus === "ready") {
    return { action: "skipped" as const, reason: "no_transition" };
  }
  if (await hasAuditKind(businessId, DESK_BOOT_AUDIT_KIND)) {
    return { action: "skipped" as const, reason: "already_booted" };
  }

  const business = await getBusiness(businessId);
  if (!business) {
    return { action: "skipped" as const, reason: "missing_business" };
  }

  const agents = await listAgents(businessId);
  const blueprint = blueprintFor(business.templateId);
  const flipPack =
    business.templateId === "marketplace-local-flip" ? defaultFlipPack(business.city) : undefined;
  const seedCtx = {
    businessId: business.id,
    templateId: business.templateId,
    city: business.city,
    businessName: business.name,
    flipPack,
  };
  const pinPaths = await seedWorkspacePins(seedCtx, agents);
  let orgoMirrored = 0;
  if (business.orgoComputerId) {
    const mirror = await mirrorWorkspaceSeedsToOrgoComputer(business.orgoComputerId, seedCtx);
    orgoMirrored = mirror.mirrored;
  }

  const orchestrator = agents.find((agent) => agent.role === "orchestrator");
  if (orchestrator) {
    const text = dayZeroOpenerText({
      templateId: business.templateId,
      businessName: business.name,
      city: business.city,
      blueprint,
    });
    await appendRow(orchestrator.id, "message", { role: "assistant", text });
  }

  let routinesQueued = 0;
  if (!business.routinesPaused) {
    if (orchestrator) {
      const routines = await listRoutines(orchestrator.id);
      const morning = routines.find((r) => r.name === "Morning owner brief" && r.enabled);
      if (morning) {
        await queueRoutine(morning.id);
        routinesQueued += 1;
      }
    }
    const scoutName = SCOUT_DAY_ZERO_ROUTINE_NAMES[business.templateId];
    if (scoutName) {
      const scout = agents.find((agent) => agent.role === "scout");
      if (scout) {
        const scoutRoutines = await listRoutines(scout.id);
        const sweep = scoutRoutines.find((r) => r.name === scoutName && r.enabled);
        if (sweep) {
          await queueRoutine(sweep.id);
          routinesQueued += 1;
        }
      }
    }
  }

  await recordAudit({
    businessId: business.id,
    userId: business.userId,
    actor: "system",
    kind: DESK_BOOT_AUDIT_KIND,
    summary: `Desk boot: ${pinPaths.length} pin file(s)${orgoMirrored ? ` (${orgoMirrored} on agent computer)` : ""}, ${routinesQueued} routine(s) queued.`,
    refId: business.templateId,
  });

  return { action: "booted" as const, pinPaths, routinesQueued };
}