"use client";

import { useCallback, useRef } from "react";
import { ClipboardList, Cog, LayoutDashboard, Pin, ScrollText, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DeskPayload } from "@/lib/desk";
import { opsTabBadge, settingsAttentionBadge } from "@/components/workspace/workspace-utils";
import {
  OPS_TAB_ORDER,
  WORKSPACE_NAV_ORDER,
  WORKSPACE_DASHBOARD_PANEL_ID,
  WORKSPACE_DASHBOARD_TAB_ID,
  WORKSPACE_SETTINGS_PANEL_ID,
  WORKSPACE_SETTINGS_TAB_ID,
  type WorkspaceOpsTab,
  type WorkspaceView,
  workspaceNavTabId,
  workspaceOpsPanelId,
} from "@/components/workspace/workspace-nav";

export const WORKSPACE_OPS_TAB_ORDER = OPS_TAB_ORDER;

export const WORKSPACE_CHAT_PANEL_ID = "workspace-chat-panel";
export const WORKSPACE_CHAT_FAB_ID = "workspace-chat-fab";

const OPS_ICONS: Record<WorkspaceOpsTab, LucideIcon> = {
  pins: Pin,
  tasks: ClipboardList,
  audit: ScrollText,
};

const OPS_LABELS: Record<WorkspaceOpsTab, string> = {
  pins: "Pins",
  tasks: "Tasks",
  audit: "Audit",
};

function opsAriaLabel(tab: WorkspaceOpsTab, desk: DeskPayload): string {
  const badge = opsTabBadge(tab, desk);
  const base = OPS_LABELS[tab];
  if (badge === null) return base;
  const noun = badge === 1 ? "item" : "items";
  return `${base}, ${badge} ${noun}`;
}

export function WorkspaceIconRail({
  activeView,
  onViewChange,
  desk,
}: {
  activeView: WorkspaceView;
  onViewChange: (view: WorkspaceView) => void;
  desk: DeskPayload;
}) {
  const tablistRef = useRef<HTMLDivElement>(null);
  const activeIndex = WORKSPACE_NAV_ORDER.indexOf(activeView);
  const settingsBadge = settingsAttentionBadge(desk);

  const focusTab = useCallback((view: WorkspaceView) => {
    tablistRef.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(workspaceNavTabId(view))}`)?.focus();
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    if (activeIndex < 0) return;
    let next: WorkspaceView | null = null;
    switch (event.key) {
      case "ArrowRight":
        next = WORKSPACE_NAV_ORDER[(activeIndex + 1) % WORKSPACE_NAV_ORDER.length]!;
        break;
      case "ArrowLeft":
        next = WORKSPACE_NAV_ORDER[(activeIndex - 1 + WORKSPACE_NAV_ORDER.length) % WORKSPACE_NAV_ORDER.length]!;
        break;
      case "Home":
        next = WORKSPACE_NAV_ORDER[0]!;
        break;
      case "End":
        next = WORKSPACE_NAV_ORDER[WORKSPACE_NAV_ORDER.length - 1]!;
        break;
      default:
        return;
    }
    event.preventDefault();
    onViewChange(next);
    focusTab(next);
  }

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label="Workspace"
      aria-orientation="horizontal"
      data-active-index={activeIndex}
      className="workspace-header-ops workspace-icon-rail"
      data-testid="workspace-ops-toggle-cluster"
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        role="tab"
        id={WORKSPACE_DASHBOARD_TAB_ID}
        aria-selected={activeView === "dashboard"}
        aria-controls={WORKSPACE_DASHBOARD_PANEL_ID}
        tabIndex={activeView === "dashboard" ? 0 : -1}
        aria-label="Dashboard"
        title="Dashboard"
        onClick={() => onViewChange("dashboard")}
        className={cn("workspace-icon-tab", activeView === "dashboard" && "workspace-icon-tab--active")}
      >
        <LayoutDashboard className="size-5 shrink-0" aria-hidden />
      </button>
      {OPS_TAB_ORDER.map((tab) => {
        const selected = activeView === tab;
        const badge = opsTabBadge(tab, desk);
        const Icon = OPS_ICONS[tab];
        const label = OPS_LABELS[tab];
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={workspaceNavTabId(tab)}
            aria-selected={selected}
            aria-controls={workspaceOpsPanelId(tab)}
            tabIndex={selected ? 0 : -1}
            aria-label={opsAriaLabel(tab, desk)}
            title={label}
            onClick={() => onViewChange(tab)}
            className={cn("workspace-icon-tab", selected && "workspace-icon-tab--active")}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            {badge !== null ? (
              <span className="workspace-icon-tab-badge" aria-hidden>
                {badge > 9 ? "9+" : badge}
              </span>
            ) : null}
          </button>
        );
      })}
      <button
        type="button"
        id={WORKSPACE_SETTINGS_TAB_ID}
        role="tab"
        aria-selected={activeView === "settings"}
        aria-controls={WORKSPACE_SETTINGS_PANEL_ID}
        tabIndex={activeView === "settings" ? 0 : -1}
        aria-label={settingsBadge ? `Settings, ${settingsBadge} items need attention` : "Settings"}
        title="Settings"
        data-testid="workspace-settings-btn"
        onClick={() => onViewChange("settings")}
        className={cn(
          "workspace-icon-tab workspace-icon-tab--settings",
          activeView === "settings" && "workspace-icon-tab--active",
        )}
      >
        <Cog className="size-5 shrink-0" aria-hidden />
        {settingsBadge !== null ? (
          <span className="workspace-icon-tab-badge" aria-hidden>
            {settingsBadge > 9 ? "9+" : settingsBadge}
          </span>
        ) : null}
      </button>
    </div>
  );
}