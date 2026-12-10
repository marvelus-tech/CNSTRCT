"use client";

import { useCallback, useEffect, useId } from "react";
import { X } from "lucide-react";
import type { DeskPayload } from "@/lib/desk";
import { ComputersPanel } from "@/components/workspace/panels/computers-panel";
import { RoutinesPanel } from "@/components/workspace/panels/routines-panel";
import { cn } from "@/lib/utils";
import type { WorkspaceBotInfraTab } from "@/components/workspace/workspace-nav";

export function WorkspaceBotInfraSheet({
  open,
  tab,
  onTabChange,
  onClose,
  desk,
  businessId,
  busy,
  onQueue,
  onRoutinesPausedChange,
}: {
  open: boolean;
  tab: WorkspaceBotInfraTab;
  onTabChange: (tab: WorkspaceBotInfraTab) => void;
  onClose: () => void;
  desk: DeskPayload;
  businessId: string;
  busy: boolean;
  onQueue: (agentId: string, routineId: string) => void;
  onRoutinesPausedChange: () => void;
}) {
  const titleId = useId();
  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  if (!open) return null;

  const tabs: WorkspaceBotInfraTab[] = ["computers", "routines"];

  return (
    <div className="workspace-bot-infra-sheet" role="presentation">
      <button type="button" className="workspace-bot-infra-sheet__backdrop" aria-label="Close bots panel" onClick={close} />
      <aside
        className="workspace-bot-infra-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="workspace-bot-infra-sheet__header flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h2 id={titleId} className="text-sm font-semibold">
            Bots and computers
          </h2>
          <button
            type="button"
            className="workspace-chat-drawer__close"
            aria-label="Close bots panel"
            onClick={close}
          >
            <X className="size-4 shrink-0" aria-hidden />
          </button>
        </div>
        <div
          role="tablist"
          aria-label="Bots panel sections"
          className="flex border-b border-border px-2"
        >
          {tabs.map((item) => {
            const selected = tab === item;
            const label = item === "computers" ? "Computers" : "Routines";
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={selected}
                className={cn(
                  "min-h-[44px] flex-1 border-b-2 px-3 py-2 text-sm font-medium",
                  selected ? "border-foreground text-foreground" : "border-transparent text-muted",
                )}
                onClick={() => onTabChange(item)}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="workspace-bot-infra-sheet__body min-h-0 flex-1 overflow-y-auto p-4">
          {tab === "computers" ? <ComputersPanel desk={desk} /> : null}
          {tab === "routines" ? (
            <RoutinesPanel
              desk={desk}
              businessId={businessId}
              busy={busy}
              onQueue={onQueue}
              onRoutinesPausedChange={onRoutinesPausedChange}
            />
          ) : null}
        </div>
      </aside>
    </div>
  );
}