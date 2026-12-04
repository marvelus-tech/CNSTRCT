"use client";

import { cn } from "@/lib/utils";

export type WorkspaceOpsTab = "connections" | "pins" | "computers" | "routines" | "tasks" | "audit" | "leads";

export const OPS_TAB_ORDER: WorkspaceOpsTab[] = [
  "connections",
  "pins",
  "computers",
  "routines",
  "tasks",
  "audit",
  "leads",
];

export function workspaceOpsPanelId(tab: WorkspaceOpsTab) {
  return `workspace-ops-${tab}-panel`;
}

export function workspaceOpsTabId(tab: WorkspaceOpsTab) {
  return `workspace-ops-${tab}-tab`;
}

export function WorkspaceOpsTabPanel({
  tab,
  activeTab,
  children,
}: {
  tab: WorkspaceOpsTab;
  activeTab: WorkspaceOpsTab;
  children: React.ReactNode;
}) {
  const hidden = activeTab !== tab;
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