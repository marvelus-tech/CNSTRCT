"use client";

import { useCallback, useEffect, useId } from "react";
import { X } from "lucide-react";
import { LeadsPanel } from "@/components/workspace/panels/leads-panel";
import type { DeskPayload } from "@/lib/desk";

export function WorkspaceLeadsSheet({
  open,
  onClose,
  desk,
  leadCount,
}: {
  open: boolean;
  onClose: () => void;
  desk: DeskPayload;
  leadCount: number;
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

  return (
    <div className="workspace-leads-sheet" role="presentation">
      <button type="button" className="workspace-bot-infra-sheet__backdrop" aria-label="Close leads" onClick={close} />
      <aside className="workspace-bot-infra-sheet__panel workspace-leads-sheet__panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <h2 id={titleId} className="text-sm font-semibold">
            Leads ({leadCount})
          </h2>
          <button type="button" className="workspace-chat-drawer__close" aria-label="Close leads" onClick={close}>
            <X className="size-4 shrink-0" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <LeadsPanel desk={desk} />
        </div>
      </aside>
    </div>
  );
}