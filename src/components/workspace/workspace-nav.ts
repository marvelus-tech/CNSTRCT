/** Workspace shell navigation: dashboard + ops tabs + settings cog. */

import type { DashboardStage } from "@/lib/workspace-dashboard-metrics";
import { parseDashboardStageParam } from "@/lib/workspace-dashboard-metrics";

export type WorkspaceOpsTab = "tasks" | "pins" | "audit";

export type WorkspaceView = "dashboard" | WorkspaceOpsTab | "settings";

export type WorkspaceBotInfraTab = "computers" | "routines";

export type ChatPanelSection = "thread" | WorkspaceBotInfraTab;

export const OPS_TAB_ORDER: WorkspaceOpsTab[] = ["tasks", "pins", "audit"];

/** Icon rail order: dashboard first, then ops tabs, then settings. */
export const WORKSPACE_NAV_ORDER: WorkspaceView[] = ["dashboard", ...OPS_TAB_ORDER, "settings"];

export const WORKSPACE_DASHBOARD_TAB_ID = "workspace-ops-dashboard-tab";
export const WORKSPACE_DASHBOARD_PANEL_ID = "workspace-ops-dashboard-panel";

export const WORKSPACE_SETTINGS_HASH = "settings";
export const WORKSPACE_CONNECTIONS_HASH = "connections";

export function workspaceOpsPanelId(tab: WorkspaceOpsTab) {
  return `workspace-ops-${tab}-panel`;
}

export function workspaceOpsTabId(tab: WorkspaceOpsTab) {
  return `workspace-ops-${tab}-tab`;
}

export const WORKSPACE_SETTINGS_TAB_ID = "workspace-ops-settings-tab";
export const WORKSPACE_SETTINGS_PANEL_ID = "workspace-ops-settings-panel";

export function workspaceNavTabId(view: WorkspaceView): string {
  if (view === "settings") return WORKSPACE_SETTINGS_TAB_ID;
  if (view === "dashboard") return WORKSPACE_DASHBOARD_TAB_ID;
  return workspaceOpsTabId(view);
}

export function parseWorkspaceDeepLink(hash: string, search: string): {
  view: WorkspaceView | null;
  dashboardStage: DashboardStage | null;
  openChat: boolean;
  chatSection: ChatPanelSection | null;
} {
  const normalized = hash.replace(/^#/, "").toLowerCase();
  const params = new URLSearchParams(search);
  const panel = params.get("panel");
  const dashboardStage = parseDashboardStageParam(params.get("stage"));
  let view: WorkspaceView | null = null;
  if (normalized === WORKSPACE_CONNECTIONS_HASH || normalized === WORKSPACE_SETTINGS_HASH) {
    view = "settings";
  } else if (normalized === "dashboard") {
    view = "dashboard";
  } else if (normalized === "tasks" || normalized === "pins" || normalized === "audit") {
    view = normalized;
  }
  if (panel === "computers" || panel === "routines") {
    return { view, dashboardStage, openChat: true, chatSection: panel };
  }
  return { view, dashboardStage, openChat: false, chatSection: null };
}