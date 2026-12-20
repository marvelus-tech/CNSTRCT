"use client";

import { ChevronDown } from "lucide-react";
import { WorkspaceBotAvatar } from "@/components/workspace/workspace-bot-avatar";
import type { DeskPayload } from "@/lib/desk";
import { specialistNames } from "@/components/workspace/workspace-utils";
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

const ROLE_SUBTEXT = "Chief of staff · you command; specialists execute";

/** Single orchestrator header: full identity row toggles the crew roster tray. */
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
  const routedTo = specialistNames(desk);
  const trayId = `${crewToggleId}-tray`;
  const crewLabel = crewOpen ? `Hide crew for ${orchestrator.name}` : `Show crew for ${orchestrator.name}`;

  return (
    <button
      type="button"
      id={crewToggleId}
      data-testid="workspace-orchestrator-crew-trigger"
      aria-expanded={crewOpen}
      aria-controls={trayId}
      aria-label={crewLabel}
      onClick={onCrewToggle}
      className="workspace-chat-orchestrator-trigger flex w-full items-start gap-3 border border-border bg-card py-2 pl-2 pr-3 text-left shadow-sm hover:bg-muted/30 motion-reduce:transition-none"
    >
      <WorkspaceBotAvatar role={orchestrator.role} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-medium">
          <span className="truncate">{orchestrator.name}</span>
          {status ? (
            <span
              className={cn("size-1.5 shrink-0 rounded-full", status.className)}
              title={status.label}
              aria-label={status.label}
            />
          ) : null}
        </p>
        <p className="text-xs leading-relaxed text-muted">{ROLE_SUBTEXT}</p>
        {routedTo ? (
          <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted">Routes work to {routedTo}</p>
        ) : null}
      </div>
      <ChevronDown
        className={cn(
          "mt-0.5 size-4 shrink-0 text-muted transition-transform motion-reduce:transition-none",
          crewOpen && "rotate-180",
        )}
        aria-hidden
      />
    </button>
  );
}