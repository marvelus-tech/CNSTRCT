"use client";

import { useCallback, useRef } from "react";
import {
  CalendarClock,
  MessageCircle,
  Monitor,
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

export type WorkspaceView = "chat" | WorkspaceOpsTab;

export const WORKSPACE_RAIL_TAB_ORDER: WorkspaceView[] = ["chat", ...OPS_TAB_ORDER];

export const WORKSPACE_CHAT_PANEL_ID = "workspace-chat-panel";
export const WORKSPACE_CHAT_TAB_ID = "workspace-icon-chat-tab";

const OPS_ICONS: Record<WorkspaceOpsTab, LucideIcon> = {
  connections: Plug2,
  computers: Monitor,
  routines: CalendarClock,
  audit: ScrollText,
  leads: UserRound,
};

const OPS_LABELS: Record<WorkspaceOpsTab, string> = {
  connections: "Connections",
  computers: "Computers",
  routines: "Routines",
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

export function WorkspaceIconRail({
  view,
  onChange,
  desk,
}: {
  view: WorkspaceView;
  onChange: (view: WorkspaceView) => void;
  desk: DeskPayload;
}) {
  const tablistRef = useRef<HTMLDivElement>(null);

  const focusTab = useCallback((tab: WorkspaceView) => {
    const id = tab === "chat" ? WORKSPACE_CHAT_TAB_ID : workspaceOpsTabId(tab);
    tablistRef.current?.querySelector<HTMLButtonElement>(`#${id}`)?.focus();
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    const index = WORKSPACE_RAIL_TAB_ORDER.indexOf(view);
    if (index < 0) return;
    let next: WorkspaceView | null = null;
    switch (event.key) {
      case "ArrowRight":
        next = WORKSPACE_RAIL_TAB_ORDER[(index + 1) % WORKSPACE_RAIL_TAB_ORDER.length]!;
        break;
      case "ArrowLeft":
        next =
          WORKSPACE_RAIL_TAB_ORDER[(index - 1 + WORKSPACE_RAIL_TAB_ORDER.length) % WORKSPACE_RAIL_TAB_ORDER.length]!;
        break;
      case "Home":
        next = WORKSPACE_RAIL_TAB_ORDER[0]!;
        break;
      case "End":
        next = WORKSPACE_RAIL_TAB_ORDER[WORKSPACE_RAIL_TAB_ORDER.length - 1]!;
        break;
      default:
        return;
    }
    event.preventDefault();
    onChange(next);
    focusTab(next);
  }

  const chatSelected = view === "chat";

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label="Workspace"
      className="workspace-icon-rail"
      onKeyDown={onKeyDown}
    >
      <button
        type="button"
        role="tab"
        id={WORKSPACE_CHAT_TAB_ID}
        aria-selected={chatSelected}
        aria-controls={WORKSPACE_CHAT_PANEL_ID}
        tabIndex={chatSelected ? 0 : -1}
        aria-label="Chat"
        onClick={() => onChange("chat")}
        className={cn("workspace-icon-tab", chatSelected && "workspace-icon-tab--active")}
      >
        <MessageCircle className="size-5 shrink-0" aria-hidden />
      </button>

      <span className="workspace-icon-rail__spacer" aria-hidden />

      <div className="workspace-icon-rail__ops" role="presentation">
        {OPS_TAB_ORDER.map((tab) => {
          const selected = view === tab;
          const badge = opsTabBadge(tab, desk);
          const Icon = OPS_ICONS[tab];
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
    </div>
  );
}

export function WorkspaceIconFrame({
  view,
  onViewChange,
  desk,
  children,
}: {
  view: WorkspaceView;
  onViewChange: (view: WorkspaceView) => void;
  desk: DeskPayload;
  children: React.ReactNode;
}) {
  const chatActive = view === "chat";
  return (
    <div
      className={cn(
        "workspace-icon-frame",
        chatActive && "workspace-icon-frame--chat-active",
        chatActive ? "workspace-icon-frame--view-chat" : "workspace-icon-frame--view-ops",
      )}
    >
      <WorkspaceIconRail view={view} onChange={onViewChange} desk={desk} />
      <div className="workspace-icon-frame__body">{children}</div>
    </div>
  );
}