"use client";

import { cn } from "@/lib/utils";
import {
  OPS_TAB_ORDER,
  type WorkspaceOpsTab,
  type WorkspaceView,
  WORKSPACE_SETTINGS_PANEL_ID,
  WORKSPACE_SETTINGS_TAB_ID,
  workspaceOpsPanelId,
  workspaceOpsTabId,
} from "@/components/workspace/workspace-nav";

export {
  OPS_TAB_ORDER,
  WORKSPACE_NAV_ORDER,
  type WorkspaceOpsTab,
  type WorkspaceView,
} from "@/components/workspace/workspace-nav";
export { workspaceOpsPanelId, workspaceOpsTabId } from "@/components/workspace/workspace-nav";

export function WorkspaceOpsTabPanel({
  tab,
  activeView,
  children,
}: {
  tab: WorkspaceOpsTab;
  activeView: WorkspaceView;
  children: React.ReactNode;
}) {
  const hidden = activeView !== tab;
  return (
    <div
      role="tabpanel"
      id={workspaceOpsPanelId(tab)}
      aria-labelledby={workspaceOpsTabId(tab)}
      hidden={hidden}
      tabIndex={hidden ? undefined : 0}
      className={cn("outline-none", hidden && "hidden")}
    >
      {children}
    </div>
  );
}

export function WorkspaceSettingsPanel({ activeView, children }: { activeView: WorkspaceView; children: React.ReactNode }) {
  const hidden = activeView !== "settings";
  return (
    <div
      role="tabpanel"
      id={WORKSPACE_SETTINGS_PANEL_ID}
      aria-labelledby={WORKSPACE_SETTINGS_TAB_ID}
      hidden={hidden}
      tabIndex={hidden ? undefined : 0}
      className={cn("outline-none", hidden && "hidden")}
    >
      {children}
    </div>
  );
}