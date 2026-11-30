"use client";

import { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";
import type { DeskPayload } from "@/lib/desk";
import { opsTabBadge } from "@/components/workspace/workspace-utils";

export type WorkspaceMobileTab = "chat" | "team" | "business";
export type WorkspaceOpsTab = "connections" | "computers" | "routines" | "audit" | "leads";

const MOBILE_TAB_ORDER: WorkspaceMobileTab[] = ["chat", "team", "business"];
const MOBILE_LABELS: Record<WorkspaceMobileTab, string> = {
  chat: "Chat",
  team: "Team",
  business: "Business",
};

export const OPS_TAB_ORDER: WorkspaceOpsTab[] = ["connections", "computers", "routines", "audit", "leads"];

const OPS_LABELS: Record<WorkspaceOpsTab, string> = {
  connections: "Connections",
  computers: "Computers",
  routines: "Routines",
  audit: "Audit",
  leads: "Leads",
};

export function workspaceOpsPanelId(tab: WorkspaceOpsTab) {
  return `workspace-ops-${tab}-panel`;
}

export function workspaceOpsTabId(tab: WorkspaceOpsTab) {
  return `workspace-ops-${tab}-tab`;
}

export function WorkspaceMobileTabs({
  activeTab,
  onChange,
}: {
  activeTab: WorkspaceMobileTab;
  onChange: (tab: WorkspaceMobileTab) => void;
}) {
  const tablistRef = useRef<HTMLDivElement>(null);

  const focusTab = useCallback((tab: WorkspaceMobileTab) => {
    const el = tablistRef.current?.querySelector<HTMLButtonElement>(`#workspace-mobile-${tab}-tab`);
    el?.focus();
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    const index = MOBILE_TAB_ORDER.indexOf(activeTab);
    if (index < 0) return;
    let next: WorkspaceMobileTab | null = null;
    switch (event.key) {
      case "ArrowRight":
        next = MOBILE_TAB_ORDER[(index + 1) % MOBILE_TAB_ORDER.length]!;
        break;
      case "ArrowLeft":
        next = MOBILE_TAB_ORDER[(index - 1 + MOBILE_TAB_ORDER.length) % MOBILE_TAB_ORDER.length]!;
        break;
      case "Home":
        next = MOBILE_TAB_ORDER[0]!;
        break;
      case "End":
        next = MOBILE_TAB_ORDER[MOBILE_TAB_ORDER.length - 1]!;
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
      aria-label="Workspace sections"
      className="workspace-ops-tablist flex gap-0 border-b border-border md:hidden"
      onKeyDown={onKeyDown}
    >
      {MOBILE_TAB_ORDER.map((tab) => {
        const selected = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`workspace-mobile-${tab}-tab`}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab)}
            className={cn(
              "relative -mb-px min-h-11 min-w-[4.5rem] flex-1 border-b-2 px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none",
              selected
                ? "border-foreground text-foreground"
                : "border-transparent text-muted hover:border-border hover:text-foreground",
            )}
          >
            {MOBILE_LABELS[tab]}
          </button>
        );
      })}
    </div>
  );
}

export function WorkspaceOpsTablist({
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
    const el = tablistRef.current?.querySelector<HTMLButtonElement>(`#${workspaceOpsTabId(tab)}`);
    el?.focus();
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
      aria-label="Business operations"
      className="workspace-ops-tablist flex flex-wrap gap-0 border-b border-border"
      onKeyDown={onKeyDown}
    >
      {OPS_TAB_ORDER.map((tab) => {
        const selected = activeTab === tab;
        const badge = opsTabBadge(tab, desk);
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={workspaceOpsTabId(tab)}
            aria-selected={selected}
            aria-controls={workspaceOpsPanelId(tab)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab)}
            className={cn(
              "relative -mb-px min-h-[44px] border-b-2 px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none sm:px-4",
              selected
                ? "border-foreground text-foreground"
                : "border-transparent text-muted hover:border-border hover:text-foreground",
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              {OPS_LABELS[tab]}
              {badge !== null ? (
                <span className="hud-readout rounded-none border border-border px-1.5 py-0.5 text-[0.625rem] text-muted">
                  {badge}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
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