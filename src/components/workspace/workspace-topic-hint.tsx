"use client";

import { useEffect, useState } from "react";
import { TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { firstStepsChecklist } from "@/lib/workspace-first-steps";

const STORAGE_KEY = "cnstrct.workspace.topic-hint.v4";

export type WorkspaceTopicHintProps = {
  /** Owner-facing orchestrator display name (e.g. Bizzie). */
  orchestratorName: string;
  templateId?: string | null;
  scoutName?: string | null;
  matcherName?: string | null;
};

export function WorkspaceTopicHint({
  orchestratorName,
  templateId,
  scoutName,
  matcherName,
}: WorkspaceTopicHintProps) {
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
  const checklist = firstStepsChecklist(templateId, {
    orchestrator: orchestratorName,
    scout: scoutName?.trim() || "your scout",
    matcher: matcherName?.trim() || "your matcher",
  });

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
        {checklist ? (
          <details className="mt-2 text-sm text-muted">
            <summary className="cursor-pointer font-medium text-foreground">{checklist.summaryTitle}</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              {checklist.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        ) : null}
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