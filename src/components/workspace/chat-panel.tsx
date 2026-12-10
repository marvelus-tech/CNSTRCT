"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { CalendarClock, Monitor } from "lucide-react";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceAgentTabs } from "@/components/workspace/workspace-agent-tabs";
import { WorkspaceCrewRoster } from "@/components/workspace/workspace-crew-roster";
import { WorkspaceBotInfraSheet } from "@/components/workspace/workspace-bot-infra-sheet";
import { ChatComposer, ChatRowView } from "@/components/workspace/chat";
import { cn } from "@/lib/utils";
import { computeWorkspaceUsage, type WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import type { WorkspaceBotInfraTab } from "@/components/workspace/workspace-nav";

export function ChatPanel({
  desk,
  agent,
  billing,
  text,
  busy,
  onTextChange,
  onSend,
  onDecide,
  drawerCloseSlot,
  showOrgoGate,
  businessId,
  botInfraOpen,
  botInfraTab,
  onBotInfraOpen,
  onBotInfraTabChange,
  onBotInfraClose,
  onQueueRoutine,
  onRoutinesPausedChange,
}: {
  desk: DeskPayload;
  agent: DeskPayload["agents"][number];
  billing: WorkspaceBillingStatus | null;
  text: string;
  busy: boolean;
  onTextChange: (value: string) => void;
  onSend: () => void;
  onDecide: (
    agentId: string,
    approvalId: string,
    decision: "allow" | "deny" | "edit",
    draft?: Record<string, string>,
  ) => void;
  drawerCloseSlot?: ReactNode;
  showOrgoGate?: boolean;
  businessId: string;
  botInfraOpen: boolean;
  botInfraTab: WorkspaceBotInfraTab;
  onBotInfraOpen: (tab?: WorkspaceBotInfraTab) => void;
  onBotInfraTabChange: (tab: WorkspaceBotInfraTab) => void;
  onBotInfraClose: () => void;
  onQueueRoutine: (agentId: string, routineId: string) => void;
  onRoutinesPausedChange: () => void;
}) {
  const usage = computeWorkspaceUsage(desk, billing);
  const [crewOpen, setCrewOpen] = useState(false);
  const crewRootRef = useRef<HTMLDivElement>(null);
  const crewToggleId = useId();
  const crewTrayId = `${crewToggleId}-tray`;

  const closeCrew = useCallback(() => {
    setCrewOpen(false);
    crewRootRef.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(crewToggleId)}`)?.focus();
  }, [crewToggleId]);

  useEffect(() => {
    if (!crewOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeCrew();
    }
    function onPointerDown(event: PointerEvent) {
      const root = crewRootRef.current;
      if (root && !root.contains(event.target as Node)) closeCrew();
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [crewOpen, closeCrew]);

  return (
    <section className="workspace-chat-stage workspace-chat-panel relative flex min-h-0 flex-1 flex-col bg-transparent">
      <header className="workspace-chat-header relative shrink-0 border-b border-border px-4 pb-3 pt-4 md:pt-5">
        {drawerCloseSlot ? <div className="absolute right-3 top-3 z-10">{drawerCloseSlot}</div> : null}
        <div className="mb-2 flex flex-wrap items-center gap-2 pr-10">
          <button
            type="button"
            className="workspace-chat-toolbar-btn"
            data-testid="workspace-bot-infra-open"
            onClick={() => onBotInfraOpen("computers")}
          >
            <Monitor className="size-4 shrink-0" aria-hidden />
            <span>Computers</span>
          </button>
          <button
            type="button"
            className="workspace-chat-toolbar-btn"
            onClick={() => onBotInfraOpen("routines")}
          >
            <CalendarClock className="size-4 shrink-0" aria-hidden />
            <span>Routines</span>
          </button>
          {showOrgoGate ? (
            <button
              type="button"
              className="workspace-chat-toolbar-btn workspace-chat-toolbar-btn--attention"
              onClick={() => onBotInfraOpen("computers")}
            >
              Computers connecting
            </button>
          ) : null}
        </div>
        <div ref={crewRootRef} className="workspace-chat-capsule">
          <WorkspaceAgentTabs
            desk={desk}
            orchestratorId={agent.id}
            modelMode={desk.modelMode}
            crewToggleId={crewToggleId}
            crewOpen={crewOpen}
            onCrewToggle={() => setCrewOpen((value) => !value)}
          />
          <div
            id={crewTrayId}
            role="region"
            aria-label="Crew roster"
            aria-hidden={!crewOpen}
            className={cn(
              "workspace-chat-capsule-tray border border-border bg-card shadow-sm",
              crewOpen && "workspace-chat-capsule-tray--open",
            )}
          >
            <p className="mb-3 text-xs font-medium text-muted">Crew</p>
            <WorkspaceCrewRoster desk={desk} billing={billing} orchestratorId={agent.id} />
          </div>
        </div>
      </header>
      <div className="workspace-chat-transcript min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-3">
        {desk.agents.flatMap((item) =>
          item.rows
            .filter((row) => row.kind === "card" && row.body.status === "pending")
            .map((row) => (
              <ChatRowView
                key={row.id}
                row={row}
                desk={desk}
                businessId={businessId}
                agentName={item.name}
                agentRole={item.role}
                busy={busy}
                onDecide={(id, decision, draft) => onDecide(item.id, id, decision, draft)}
              />
            )),
        )}
        {agent.rows
          .filter((row) => !(row.kind === "card" && row.body.status === "pending"))
          .map((row) => (
            <ChatRowView
              key={row.id}
              row={row}
              desk={desk}
              businessId={businessId}
              agentName={agent.name}
              agentRole={agent.role}
              busy={busy}
              onDecide={(id, decision, draft) => onDecide(agent.id, id, decision, draft)}
            />
          ))}
      </div>
      <ChatComposer
        agentName={agent.name}
        text={text}
        busy={busy}
        tokenCapReached={usage.tokenCapReached}
        onTextChange={onTextChange}
        onSend={onSend}
      />
      <WorkspaceBotInfraSheet
        open={botInfraOpen}
        tab={botInfraTab}
        onTabChange={onBotInfraTabChange}
        onClose={onBotInfraClose}
        desk={desk}
        businessId={businessId}
        busy={busy}
        onQueue={onQueueRoutine}
        onRoutinesPausedChange={onRoutinesPausedChange}
      />
    </section>
  );
}