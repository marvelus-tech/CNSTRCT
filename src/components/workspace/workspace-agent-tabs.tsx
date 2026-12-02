"use client";

import { useId } from "react";
import { WorkspaceBotHex } from "@/components/workspace/workspace-bot-hex";
import type { DeskPayload } from "@/lib/desk";
import { cn } from "@/lib/utils";

function modelStatusDot(modelMode: DeskPayload["modelMode"]): { label: string; className: string } | null {
  if (modelMode === "mock") {
    return { label: "Mock model", className: "bg-amber-500" };
  }
  if (modelMode === "xai" || modelMode === "openai") {
    return { label: "Live model", className: "bg-emerald-500" };
  }
  return null;
}

/** Light segmented row for desk agents; orchestrator is the active command thread. */
export function WorkspaceAgentTabs({
  desk,
  orchestratorId,
  modelMode,
  crewToggleId,
  crewOpen,
  onCrewToggle,
}: {
  desk: DeskPayload;
  orchestratorId: string;
  modelMode: DeskPayload["modelMode"];
  crewToggleId: string;
  crewOpen: boolean;
  onCrewToggle: () => void;
}) {
  const tablistId = useId();
  const status = modelStatusDot(modelMode);

  return (
    <div className="workspace-agent-tabs mt-3 flex flex-wrap items-center gap-2">
      <div
        id={tablistId}
        role="tablist"
        aria-label="Business agents"
        className="workspace-agent-tabs__list inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-md border border-border bg-muted/40 p-0.5"
      >
        {desk.agents.map((item) => {
          const selected = item.id === orchestratorId;
          const disabled = !selected;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`workspace-agent-tab-${item.id}`}
              aria-selected={selected}
              disabled={disabled}
              title={disabled ? "Messages go to your chief of staff only" : undefined}
              className={cn(
                "workspace-agent-tabs__tab inline-flex min-h-9 items-center gap-1.5 rounded-[calc(var(--workspace-icon-squircle)-2px)] px-2.5 py-1.5 text-sm font-medium transition-colors motion-reduce:transition-none",
                selected
                  ? "workspace-agent-tabs__tab--active border border-border bg-card text-foreground shadow-sm"
                  : "border border-transparent text-muted opacity-70",
              )}
            >
              <WorkspaceBotHex role={item.role} mini />
              <span className="truncate">{item.name}</span>
              {selected && status ? (
                <span
                  className={cn("size-1.5 shrink-0 rounded-full", status.className)}
                  title={status.label}
                  aria-label={status.label}
                />
              ) : null}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        id={crewToggleId}
        aria-expanded={crewOpen}
        aria-controls={`${crewToggleId}-tray`}
        onClick={onCrewToggle}
        className="workspace-chat-capsule__pill workspace-agent-tabs__crew min-h-9 shrink-0 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-sm hover:bg-muted/30"
      >
        Crew
      </button>
    </div>
  );
}