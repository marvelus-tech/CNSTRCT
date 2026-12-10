"use client";

import { useCallback, useRef } from "react";
import { ClipboardList, Cog, MessageSquare, Pin, ScrollText, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DeskPayload } from "@/lib/desk";
import { opsTabBadge, settingsAttentionBadge } from "@/components/workspace/workspace-utils";
import {
  OPS_TAB_ORDER,
  WORKSPACE_SETTINGS_TAB_ID,
  type WorkspaceOpsTab,
  type WorkspaceView,
  workspaceOpsPanelId,
  workspaceOpsTabId,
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
  onOpsTabChange,
  desk,
}: {
  activeView: WorkspaceView;
  onOpsTabChange: (tab: WorkspaceOpsTab) => void;
  desk: DeskPayload;
}) {
  const tablistRef = useRef<HTMLDivElement>(null);
  const activeOpsTab = OPS_TAB_ORDER.includes(activeView as WorkspaceOpsTab) ? (activeView as WorkspaceOpsTab) : null;

  const focusTab = useCallback((tab: WorkspaceOpsTab) => {
    tablistRef.current?.querySelector<HTMLButtonElement>(`#${workspaceOpsTabId(tab)}`)?.focus();
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    if (!activeOpsTab) return;
    const index = OPS_TAB_ORDER.indexOf(activeOpsTab);
    if (index < 0) return;
    let next: WorkspaceOpsTab | null = null;
    switch (event.key) {
      case "ArrowRight":
        next = OPS_TAB_ORDER[(index + 1) % OPS_TAB_ORDER.length]!;
        break;
      case "ArrowLeft":
        next = OPS_TAB_ORDER[(index - 1 + OPS_TAB_ORDER.length) % OPS_TAB_ORDER.length]!;
        break;
      case "Home":
        next = OPS_TAB_ORDER[0]!;
        break;
      case "End":
        next = OPS_TAB_ORDER[OPS_TAB_ORDER.length - 1]!;
        break;
      default:
        return;
    }
    event.preventDefault();
    onOpsTabChange(next);
    focusTab(next);
  }

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label="Workspace"
      aria-orientation="horizontal"
      data-active-index={activeOpsTab ? OPS_TAB_ORDER.indexOf(activeOpsTab) : -1}
      className="workspace-header-ops workspace-icon-rail"
      data-testid="workspace-ops-toggle-cluster"
      onKeyDown={onKeyDown}
    >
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
            id={workspaceOpsTabId(tab)}
            aria-selected={selected}
            aria-controls={workspaceOpsPanelId(tab)}
            tabIndex={selected ? 0 : -1}
            aria-label={opsAriaLabel(tab, desk)}
            title={label}
            onClick={() => onOpsTabChange(tab)}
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
    </div>
  );
}

export function WorkspaceChatNavButton({
  active,
  onClick,
  className,
}: {
  active: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn("workspace-icon-tab workspace-nav-aux-btn", active && "workspace-nav-aux-btn--active", className)}
      aria-label="Chat with Bizzie"
      title="Chat"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      data-testid="workspace-chat-nav-btn"
    >
      <MessageSquare className="size-5 shrink-0" aria-hidden />
    </button>
  );
}

export function WorkspaceSettingsButton({
  active,
  onClick,
  desk,
}: {
  active: boolean;
  onClick: () => void;
  desk: DeskPayload;
}) {
  const badge = settingsAttentionBadge(desk);
  return (
    <button
      type="button"
      id={WORKSPACE_SETTINGS_TAB_ID}
      role="tab"
      aria-selected={active}
      aria-controls="workspace-ops-settings-panel"
      className={cn("workspace-icon-tab workspace-nav-aux-btn", active && "workspace-nav-aux-btn--active")}
      aria-label={badge ? `Settings, ${badge} items need attention` : "Settings"}
      title="Settings"
      onClick={onClick}
      data-testid="workspace-settings-btn"
    >
      <Cog className="size-5 shrink-0" aria-hidden />
      {badge !== null ? (
        <span className="workspace-icon-tab-badge" aria-hidden>
          {badge > 9 ? "9+" : badge}
        </span>
      ) : null}
    </button>
  );
}