"use client";

import { useEffect, useState } from "react";
import { Check, Circle, Loader2 } from "lucide-react";
import type { IntegrationId, IntegrationPublicState } from "@/lib/deployment-integrations-types";

type Step = {
  id: string;
  label: string;
  detail: string;
  done: boolean;
};

function configuredDetail(row: IntegrationPublicState["integrations"][number]): string {
  if (row.id === "treg") {
    return "Treg credentials configured on this deployment. New businesses still need a successful Treg provisioning job (Retry on partial cards if a step failed).";
  }
  return "Configured on this deployment";
}

function stepFromIntegration(row: IntegrationPublicState["integrations"][number]): Step {
  return {
    id: row.id,
    label: row.label,
    detail: row.configured
      ? configuredDetail(row)
      : `Add ${row.vercelEnvNames.join(" + ")} on Vercel Production, then redeploy`,
    done: row.configured,
  };
}

const ORDER: IntegrationId[] = ["supabase", "orgo", "treg", "composio", "llm"];

export function CommandCenterLaunchChecklist() {
  const [state, setState] = useState<IntegrationPublicState | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/deployment/integrations");
      if (!response.ok) {
        setError("Could not load deployment checklist.");
        return;
      }
      setState((await response.json()) as IntegrationPublicState);
    })();
  }, []);

  if (error) {
    return (
      <aside className="mb-6 border border-border bg-card/60 p-4 text-sm text-muted" aria-live="polite">
        {error}
      </aside>
    );
  }

  if (!state) {
    return (
      <aside className="mb-6 flex items-center gap-2 border border-border bg-card/40 p-4 text-sm text-muted">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Loading platform checklist…
      </aside>
    );
  }

  const byId = Object.fromEntries(state.integrations.map((row) => [row.id, row]));
  const steps = ORDER.map((id) => stepFromIntegration(byId[id]!));
  const openCount = steps.filter((step) => !step.done).length;

  return (
    <aside
      className="mb-6 border border-border bg-card/80 p-4 md:p-5"
      aria-labelledby="command-center-launch-checklist-title"
    >
      <p id="command-center-launch-checklist-title" className="text-xs font-semibold uppercase tracking-wide text-muted">
        Platform checklist ({state.deployment})
      </p>
      <p className="mt-1 text-sm text-muted">
        {openCount === 0
          ? "All tracked credentials are on this deployment. Retry provisioning on a business when a step chip still shows failed — env configured does not rewind past job failures."
          : `${openCount} item${openCount === 1 ? "" : "s"} still open on this deployment.`}
      </p>
      <ol className="mt-4 space-y-3">
        {steps.map((step) => (
          <li key={step.id} className="flex gap-3 text-sm">
            <span className="mt-0.5 shrink-0 text-muted" aria-hidden>
              {step.done ? <Check className="size-4 text-emerald-600" /> : <Circle className="size-4" />}
            </span>
            <span>
              <span className="font-medium text-foreground">{step.label}</span>
              <span className="mt-0.5 block text-xs leading-5 text-muted">{step.detail}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs leading-5 text-muted">
        Approvals still gate shell commands and outbound drafts. Gmail send stays local outbox in this MVP even after Composio
        connects.
      </p>
    </aside>
  );
}