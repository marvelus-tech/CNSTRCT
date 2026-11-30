"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "cnstrct.workspace.topic-hint.v2";

export function WorkspaceTopicHint({ orchestratorName }: { orchestratorName: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="workspace-topic-hint mt-3 rounded-none border border-border bg-card p-3 text-sm leading-6 text-muted">
      <p className="hud-readout text-muted">Workspace</p>
      <p className="mt-1 text-foreground">
        You message <span className="font-medium">{orchestratorName}</span> only. A new message closes open approvals on
        this desk.
      </p>
      <button
        type="button"
        className="mt-2 text-xs underline"
        onClick={() => {
          try {
            localStorage.setItem(STORAGE_KEY, "1");
          } catch {
            /* ignore */
          }
          setVisible(false);
        }}
      >
        Dismiss
      </button>
    </div>
  );
}