"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceAgentTabs } from "@/components/workspace/workspace-agent-tabs";
import { WorkspaceCrewRoster } from "@/components/workspace/workspace-crew-roster";
import { ChatComposer, ChatRowView } from "@/components/workspace/chat";
import { cn } from "@/lib/utils";
import { computeWorkspaceUsage, type WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";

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
}) {
  const usage = computeWorkspaceUsage(desk, billing);
  const businessId = desk.business?.id ?? "";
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
    </section>
  );
}