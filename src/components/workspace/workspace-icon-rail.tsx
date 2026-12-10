"use client";

import { useCallback, useRef } from "react";
import {
  CalendarClock,
  ClipboardList,
  Monitor,
  Pin,
  Plug2,
  ScrollText,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DeskPayload } from "@/lib/desk";
import { opsTabBadge } from "@/components/workspace/workspace-utils";
import {
  OPS_TAB_ORDER,
  type WorkspaceOpsTab,
  workspaceOpsPanelId,
  workspaceOpsTabId,
} from "@/components/workspace/workspace-tabs";

export const WORKSPACE_OPS_TAB_ORDER = OPS_TAB_ORDER;

export const WORKSPACE_CHAT_PANEL_ID = "workspace-chat-panel";
export const WORKSPACE_CHAT_FAB_ID = "workspace-chat-fab";

const OPS_ICONS: Record<WorkspaceOpsTab, LucideIcon> = {
  connections: Plug2,
  pins: Pin,
  computers: Monitor,
  routines: CalendarClock,
  tasks: ClipboardList,
  audit: ScrollText,
  leads: UserRound,
};

const OPS_LABELS: Record<WorkspaceOpsTab, string> = {
  connections: "Connections",
  pins: "Pins",
  computers: "Computers",
  routines: "Routines",
  tasks: "Tasks",
  audit: "Audit",
  leads: "Leads",
};

function opsAriaLabel(tab: WorkspaceOpsTab, desk: DeskPayload): string {
  const badge = opsTabBadge(tab, desk);
  const base = OPS_LABELS[tab];
  if (badge === null) return base;
  const noun = badge === 1 ? "item" : "items";
  return `${base}, ${badge} ${noun}`;
}

/** Ops section tabs in the workspace header (segmented pill track). */
export function WorkspaceIconRail({
  activeTab,
  onChange,
  desk,
}: {
  activeTab: WorkspaceOpsTab;
  onChange: (tab: WorkspaceOpsTab) => void;
  desk: DeskPayload;
}) {
  const tablistRef = useRef<HTMLDivElement>(null);

  const focusTab = useCallback((tab: WorkspaceOpsTab) => {
    tablistRef.current?.querySelector<HTMLButtonElement>(`#${workspaceOpsTabId(tab)}`)?.focus();
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    const index = OPS_TAB_ORDER.indexOf(activeTab);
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
    onChange(next);
    focusTab(next);
  }

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label="Workspace"
      aria-orientation="horizontal"
      data-active-index={OPS_TAB_ORDER.indexOf(activeTab)}
      className="workspace-header-ops workspace-icon-rail"
      data-testid="workspace-ops-toggle-cluster"
      onKeyDown={onKeyDown}
    >
      {OPS_TAB_ORDER.map((tab) => {
        const selected = activeTab === tab;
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
            onClick={() => onChange(tab)}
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