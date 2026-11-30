"use client";

import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "cnstrct.workspace.topic-hint.v2";

export type WorkspaceTopicHintProps = {
  /** Owner-facing orchestrator display name (e.g. Bizzie). */
  orchestratorName: string;
};

export function WorkspaceTopicHint({ orchestratorName }: WorkspaceTopicHintProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  if (!visible) return null;

  const titleId = "workspace-topic-hint-title";

  return (
    <div
      className="workspace-inline-alert workspace-topic-hint mt-3 flex gap-3 rounded-none border border-border bg-card p-3"
      role="note"
      aria-labelledby={titleId}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="hud-readout text-muted">Desk</p>
        <p id={titleId} className="mt-1 text-sm font-medium text-foreground">
          One thread on this desk
        </p>
        <p className="mt-1 text-sm leading-6 text-muted">
          You message <span className="font-medium text-foreground">{orchestratorName}</span> only. A new message closes
          open approvals on this desk.
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 shrink-0 self-start rounded-none px-2 text-xs normal-case tracking-normal"
        onClick={dismiss}
      >
        Dismiss
      </Button>
    </div>
  );
}