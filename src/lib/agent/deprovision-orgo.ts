/**
 * Best-effort Orgo teardown when a business is destroyed.
 * Only touches the workspace named cnstrct-{businessId} and its desktops.
 */
import { findWorkspaceByName, orgo, OrgoError, orgoWorkspaceName, type OrgoWorkspace } from "./orgo";
import { getBusiness } from "../store";

const SAFE_COMPUTER_ID = /^[A-Za-z0-9_-]+$/;

function redact(message: string) {
  let text = message;
  const key = process.env.ORGO_API_KEY;
  if (key) text = text.split(key).join("[redacted]");
  return text.replace(/Bearer\s+\S+/gi, "Bearer [redacted]").replace(/\bsk_[A-Za-z0-9_-]+\b/g, "[redacted]");
}

function safeComputerId(id: string) {
  return SAFE_COMPUTER_ID.test(id);
}

export type DeprovisionOrgoOutcome = {
  /** Always true: BizOS destroy must not block on Orgo. */
  ok: true;
  computerIds: string[];
  warnings: string[];
};

function warn(warnings: string[], message: string) {
  warnings.push(redact(message));
  console.warn("[deprovision-orgo]", redact(message));
}

/**
 * Delete BizOS-provisioned Orgo resources for one business id.
 * Finds the cnstrct-{businessId} workspace when ids are missing from the row.
 */
export async function deprovisionOrgoForBusiness(businessId: string): Promise<DeprovisionOrgoOutcome> {
  const warnings: string[] = [];
  const removed: string[] = [];
  const expectedWorkspaceName = orgoWorkspaceName(businessId);

  if (!process.env.ORGO_API_KEY) {
    warn(warnings, "ORGO_API_KEY is not set; Orgo computers were not removed.");
    return { ok: true, computerIds: [], warnings };
  }

  const business = await getBusiness(businessId);
  let workspace: OrgoWorkspace | null = null;

  try {
    const list = await orgo.listWorkspaces();
    const workspaces = list.workspaces ?? [];
    workspace = findWorkspaceByName(workspaces, expectedWorkspaceName);
    if (!workspace && business?.orgoWorkspaceId) {
      const byId = workspaces.find((item) => item.id === business.orgoWorkspaceId);
      if (byId && byId.name.trim().toLowerCase() === expectedWorkspaceName.trim().toLowerCase()) {
        workspace = byId;
      } else if (byId) {
        warn(
          warnings,
          `Stored orgo_workspace_id points at "${byId.name}", not ${expectedWorkspaceName}; skipping Orgo cleanup.`,
        );
      }
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : "list workspaces failed";
    warn(warnings, `Could not list Orgo workspaces: ${detail}`);
    workspace = null;
  }

  const ids = new Set<string>();
  if (business?.orgoComputerId) {
    if (safeComputerId(business.orgoComputerId)) ids.add(business.orgoComputerId);
    else warn(warnings, `Business orgo_computer_id is not safe to send; skipped.`);
  }
  if (workspace) {
    for (const desktop of workspace.desktops ?? []) {
      if (!desktop.id) continue;
      if (safeComputerId(desktop.id)) ids.add(desktop.id);
      else warn(warnings, `Skipping unsafe desktop id in ${expectedWorkspaceName}.`);
    }
  }

  for (const id of ids) {
    try {
      await orgo.deleteComputer(id);
      removed.push(id);
    } catch (error) {
      if (error instanceof OrgoError && error.status === 404) {
        removed.push(id);
        continue;
      }
      const detail = error instanceof Error ? error.message : "delete failed";
      warn(warnings, `Could not remove Orgo computer ${id}: ${detail}`);
    }
  }

  if (workspace?.id) {
    try {
      const list = await orgo.listWorkspaces();
      const refreshed = (list.workspaces ?? []).find((item) => item.id === workspace!.id);
      const nameOk =
        refreshed &&
        refreshed.name.trim().toLowerCase() === expectedWorkspaceName.trim().toLowerCase();
      const empty = (refreshed?.desktops ?? []).length === 0;
      if (nameOk && empty) {
        await orgo.deleteWorkspace(workspace.id);
      }
    } catch (error) {
      if (error instanceof OrgoError && error.status === 404) {
        // already gone
      } else {
        const detail = error instanceof Error ? error.message : "workspace delete failed";
        warn(warnings, `Could not remove Orgo workspace ${workspace.id}: ${detail}`);
      }
    }
  }

  return { ok: true, computerIds: removed, warnings };
}