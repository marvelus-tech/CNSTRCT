"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceAgentTabs } from "@/components/workspace/workspace-agent-tabs";
import { WorkspaceCrewRoster } from "@/components/workspace/workspace-crew-roster";
import { ComputersPanel } from "@/components/workspace/panels/computers-panel";
import { RoutinesPanel } from "@/components/workspace/panels/routines-panel";
import { ChatComposer, ChatRowView } from "@/components/workspace/chat";
import { cn } from "@/lib/utils";
import { computeWorkspaceUsage, type WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import type { ChatPanelSection } from "@/components/workspace/workspace-nav";

const CHAT_SECTION_LABELS: Record<ChatPanelSection, string> = {
  thread: "Messages",
  computers: "Computers",
  routines: "Routines",
};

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
  section,
  onSectionChange,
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
  section: ChatPanelSection;
  onSectionChange: (section: ChatPanelSection) => void;
  onQueueRoutine: (agentId: string, routineId: string) => void;
  onRoutinesPausedChange: () => void;
}) {
  const usage = computeWorkspaceUsage(desk, billing);
  const [crewOpen, setCrewOpen] = useState(false);
  const crewRootRef = useRef<HTMLDivElement>(null);
  const crewToggleId = useId();
  const crewTrayId = `${crewToggleId}-tray`;
  const sectionTabId = useId();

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

  const sections: ChatPanelSection[] = ["thread", "computers", "routines"];

  return (
    <section className="workspace-chat-stage workspace-chat-panel relative flex min-h-0 flex-1 flex-col bg-transparent">
      <header className="workspace-chat-header relative shrink-0 border-b border-border px-4 pb-3 pt-4 md:pt-5">
        {drawerCloseSlot ? <div className="absolute right-3 top-3 z-10">{drawerCloseSlot}</div> : null}
        <div ref={crewRootRef} className="workspace-chat-capsule pr-10">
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
        <div
          role="tablist"
          aria-label="Chat sections"
          className="workspace-chat-section-tabs mt-3 flex gap-1 pr-10"
          data-testid="workspace-chat-section-tabs"
        >
          {sections.map((item) => {
            const selected = section === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                id={`${sectionTabId}-${item}`}
                aria-selected={selected}
                data-testid={item === "computers" ? "workspace-chat-section-computers" : undefined}
                className={cn(
                  "workspace-chat-section-tab min-h-[36px] flex-1 rounded-full border px-2 py-1.5 text-xs font-medium",
                  selected
                    ? "border-foreground bg-foreground/10 text-foreground"
                    : "border-border text-muted hover:text-foreground",
                )}
                onClick={() => onSectionChange(item)}
              >
                {CHAT_SECTION_LABELS[item]}
              </button>
            );
          })}
        </div>
        {showOrgoGate && section === "thread" ? (
          <p className="mt-2 pr-10 text-xs text-muted">
            Agent computers are still connecting.{" "}
            <button
              type="button"
              className="font-medium text-foreground underline-offset-2 hover:underline"
              onClick={() => onSectionChange("computers")}
            >
              Open Computers
            </button>
          </p>
        ) : null}
      </header>

      {section === "thread" ? (
        <>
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
        </>
      ) : (
        <div className="workspace-chat-infra-panel min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {section === "computers" ? <ComputersPanel desk={desk} /> : null}
          {section === "routines" ? (
            <RoutinesPanel
              desk={desk}
              businessId={businessId}
              busy={busy}
              onQueue={onQueueRoutine}
              onRoutinesPausedChange={onRoutinesPausedChange}
            />
          ) : null}
        </div>
      )}
    </section>
  );
}