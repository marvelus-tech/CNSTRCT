"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceBotHex } from "@/components/workspace/workspace-bot-hex";
import { WorkspaceCrewRoster } from "@/components/workspace/workspace-crew-roster";
import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import { cn } from "@/lib/utils";

export function WorkspaceCrewCapsule({
  desk,
  billing,
  orchestrator,
}: {
  desk: DeskPayload;
  billing: WorkspaceBillingStatus | null;
  orchestrator: DeskPayload["agents"][number];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const trayId = useId();

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    function onPointerDown(event: PointerEvent) {
      const root = rootRef.current;
      if (root && !root.contains(event.target as Node)) close();
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, close]);

  return (
    <div ref={rootRef} className="workspace-chat-capsule pointer-events-none absolute left-1/2 top-3 z-20 w-[min(100%,20rem)] -translate-x-1/2">
      <button
        ref={toggleRef}
        type="button"
        className="workspace-chat-capsule__pill pointer-events-auto mx-auto flex w-full items-center justify-center gap-2 border border-border bg-card px-3 py-2 text-sm font-medium shadow-sm"
        aria-expanded={open}
        aria-controls={trayId}
        onClick={() => setOpen((value) => !value)}
      >
        <WorkspaceBotHex role={orchestrator.role} mini />
        <span className="truncate">{orchestrator.name}</span>
        <ChevronDown
          className={cn("size-4 shrink-0 text-muted transition-transform motion-reduce:transition-none", open && "rotate-180")}
          aria-hidden
        />
      </button>
      <div
        id={trayId}
        role="region"
        aria-label="Crew roster"
        aria-hidden={!open}
        className={cn("workspace-chat-capsule-tray border border-border bg-card shadow-sm", open && "workspace-chat-capsule-tray--open")}
      >
        <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">Crew</p>
        <WorkspaceCrewRoster desk={desk} billing={billing} orchestratorId={orchestrator.id} />
      </div>
    </div>
  );
}