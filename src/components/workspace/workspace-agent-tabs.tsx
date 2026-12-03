"use client";

import { ChevronDown } from "lucide-react";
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

/** Single orchestrator control; toggles the crew roster tray. */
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
  const orchestrator = desk.agents.find((item) => item.id === orchestratorId) ?? desk.agents[0];
  const status = modelStatusDot(modelMode);
  const trayId = `${crewToggleId}-tray`;
  const crewLabel = crewOpen ? `Hide crew for ${orchestrator.name}` : `Show crew for ${orchestrator.name}`;

  return (
    <div className="workspace-agent-tabs mt-3">
      <button
        type="button"
        id={crewToggleId}
        aria-expanded={crewOpen}
        aria-controls={trayId}
        aria-label={crewLabel}
        onClick={onCrewToggle}
        className="workspace-chat-capsule__pill inline-flex min-h-9 w-full max-w-full items-center gap-2 border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground shadow-sm hover:bg-muted/30 motion-reduce:transition-none sm:w-auto"
      >
        <WorkspaceBotHex role={orchestrator.role} mini />
        <span className="truncate">{orchestrator.name}</span>
        {status ? (
          <span
            className={cn("size-1.5 shrink-0 rounded-full", status.className)}
            title={status.label}
            aria-label={status.label}
          />
        ) : null}
        <ChevronDown
          className={cn(
            "ml-auto size-4 shrink-0 text-muted transition-transform motion-reduce:transition-none sm:ml-0",
            crewOpen && "rotate-180",
          )}
          aria-hidden
        />
      </button>
    </div>
  );
}