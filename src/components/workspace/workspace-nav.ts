/** Workspace shell navigation: slim ops pill + settings cog (ops stage default). */

export type WorkspaceOpsTab = "tasks" | "pins" | "audit";

export type WorkspaceView = WorkspaceOpsTab | "settings";

export type WorkspaceBotInfraTab = "computers" | "routines";

export type ChatPanelSection = "thread" | WorkspaceBotInfraTab;

export const OPS_TAB_ORDER: WorkspaceOpsTab[] = ["tasks", "pins", "audit"];

/** Full ops pill order (tasks, pins, audit, settings cog). */
export const WORKSPACE_NAV_ORDER: WorkspaceView[] = [...OPS_TAB_ORDER, "settings"];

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
  return view === "settings" ? WORKSPACE_SETTINGS_TAB_ID : workspaceOpsTabId(view);
}

export function parseWorkspaceDeepLink(hash: string, search: string): {
  view: WorkspaceView | null;
  openChat: boolean;
  chatSection: ChatPanelSection | null;
} {
  const normalized = hash.replace(/^#/, "").toLowerCase();
  const panel = new URLSearchParams(search).get("panel");
  let view: WorkspaceView | null = null;
  if (normalized === WORKSPACE_CONNECTIONS_HASH || normalized === WORKSPACE_SETTINGS_HASH) {
    view = "settings";
  } else if (normalized === "tasks" || normalized === "pins" || normalized === "audit") {
    view = normalized;
  }
  if (panel === "computers" || panel === "routines") {
    return { view, openChat: true, chatSection: panel };
  }
  return { view, openChat: false, chatSection: null };
}