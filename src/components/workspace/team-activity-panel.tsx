"use client";

import type { DeskPayload } from "@/lib/desk";
import { WorkspaceBotAvatar } from "@/components/workspace/workspace-bot-avatar";
import { buildTeamActivityItems } from "@/components/workspace/workspace-utils";

export function TeamActivityPanel({ desk }: { desk: DeskPayload }) {
  const items = buildTeamActivityItems(desk);

  return (
    <section
      className="workspace-team-feed flex min-h-[min(70dvh,100%)] flex-col border border-border bg-background"
      aria-label="Team activity"
    >
      <header className="workspace-team-feed__header border-b border-border px-4 py-3">
        <h2 className="text-sm font-medium">Team activity</h2>
        <p className="mt-1 text-xs text-muted" title="Specialists are reached through your chief of staff">
          Read-only feed from specialists on this business. Message {desk.agents.find((a) => a.role === "orchestrator")?.name ?? "your chief of staff"} to delegate.
        </p>
      </header>
      <div className="workspace-team-feed__scroll flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {items.length === 0 ? (
          <p className="text-center text-sm text-muted">No specialist activity yet. Delegated work will show up here.</p>
        ) : (
          items.map((item) => (
            <article key={item.id} className="workspace-team-feed__item">
              {item.hudStyle ? (
                <p className="hud-readout text-center text-xs text-muted">{item.body}</p>
              ) : (
                <div className="workspace-chat-bubble workspace-chat-bubble--assistant max-w-[95%]">
                  <div className="mb-2 flex items-center gap-2">
                    <WorkspaceBotAvatar role={item.agentRole} mini />
                    <span className="text-xs font-medium text-muted">{item.agentName}</span>
                  </div>
                  <div className="workspace-chat-bubble--assistant__body whitespace-pre-wrap">{item.body}</div>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}