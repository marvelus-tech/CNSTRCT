"use client";

import { useEffect, useState } from "react";
import { TriangleAlert, X } from "lucide-react";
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
    <div className="workspace-topic-hint" role="note" aria-labelledby={titleId}>
      <TriangleAlert className="workspace-topic-hint__icon" aria-hidden />
      <div className="min-w-0 flex-1">
        <p id={titleId} className="text-sm font-semibold text-foreground">
          One thread for this business
        </p>
        <p className="mt-1 text-sm leading-6 text-muted">
          You message <span className="font-medium text-foreground">{orchestratorName}</span> only. A new message closes
          open approvals for this business.
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 w-8 shrink-0 self-start rounded-none p-0 normal-case tracking-normal"
        onClick={dismiss}
        aria-label="Dismiss workspace hint"
      >
        <X className="size-4" aria-hidden />
      </Button>
    </div>
  );
}