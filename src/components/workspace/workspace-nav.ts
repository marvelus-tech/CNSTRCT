/** Workspace shell navigation: chat-primary with slim ops pill + settings cog. */

export type WorkspaceOpsTab = "tasks" | "pins" | "audit";

export type WorkspaceView = "chat" | WorkspaceOpsTab | "settings";

export type WorkspaceBotInfraTab = "computers" | "routines";

export const OPS_TAB_ORDER: WorkspaceOpsTab[] = ["tasks", "pins", "audit"];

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

export function parseWorkspaceDeepLink(hash: string, search: string): {
  view: WorkspaceView;
  botInfraTab: WorkspaceBotInfraTab | null;
} {
  const normalized = hash.replace(/^#/, "").toLowerCase();
  const panel = new URLSearchParams(search).get("panel");
  if (normalized === WORKSPACE_CONNECTIONS_HASH || normalized === WORKSPACE_SETTINGS_HASH) {
    return { view: "settings", botInfraTab: null };
  }
  if (normalized === "tasks" || normalized === "pins" || normalized === "audit") {
    return { view: normalized, botInfraTab: null };
  }
  if (panel === "computers" || panel === "routines") {
    return { view: "chat", botInfraTab: panel };
  }
  return { view: "chat", botInfraTab: null };
}