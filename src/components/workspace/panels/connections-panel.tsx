"use client";

import type { DeskPayload } from "@/lib/desk";
import { WorkspaceCapabilityRow } from "@/components/workspace/workspace-capability-row";
import { WorkspaceModelProviderRow } from "@/components/workspace/workspace-model-provider-row";
import {
  AGENT_CAPABILITY_META,
  capabilityPrimaryCta,
  capabilityStateLabel,
  capabilityStatePillClass,
  ownerGmailRow,
  type AgentCapabilityId,
} from "@/components/workspace/workspace-connections-catalog";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import { cn } from "@/lib/utils";

export function ConnectionsPanel({
  desk,
  businessId,
  busy,
  onError,
  onBusy,
}: {
  desk: DeskPayload;
  businessId: string;
  busy: boolean;
  onError: (message: string) => void;
  onBusy: (value: boolean) => void;
}) {
  const gmail = ownerGmailRow(desk);

  async function configureCapability(capabilityId: AgentCapabilityId) {
    onBusy(true);
    const res = await fetch(`/api/businesses/${businessId}/capabilities/${capabilityId}/configure`, {
      method: "POST",
    });
    const json = (await res.json()) as { error?: string; message?: string };
    onBusy(false);
    if (!res.ok) {
      onError(json.error ?? json.message ?? "Configuration is not available yet.");
    }
  }

  async function connectGmail() {
    onBusy(true);
    const res = await fetch(`/api/businesses/${businessId}/connections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolkit: "gmail" }),
    });
    const json = (await res.json()) as { redirectUrl?: string; error?: string };
    onBusy(false);
    if (json.redirectUrl) window.location.href = json.redirectUrl;
    else if (json.error) onError(json.error);
  }

  return (
    <div className="space-y-4 text-sm">
      <section aria-labelledby="workspace-connections-ai-model">
        <p id="workspace-connections-ai-model" className="hud-readout text-muted">
          AI model
        </p>
        <ul className="mt-2 space-y-2">
          <WorkspaceModelProviderRow provider={desk.modelProvider} />
        </ul>
      </section>

      <hr className="workspace-connections-hairline border-0 border-t border-border" />

      <section aria-labelledby="workspace-connections-agent-capabilities">
        <p id="workspace-connections-agent-capabilities" className="hud-readout text-muted">
          Agent capabilities
        </p>
        <ul className="mt-2 space-y-2">
          {desk.connections.agentCapabilities.map((cap) => {
            const meta = AGENT_CAPABILITY_META[cap.id];
            return (
              <WorkspaceCapabilityRow
                key={cap.id}
                kicker={meta.kicker}
                title={meta.title}
                summary={cap.summary || meta.mission}
                state={cap.state}
                icon={meta.icon}
                busy={busy}
                onPrimaryAction={
                  capabilityPrimaryCta(cap.state)
                    ? () => void configureCapability(cap.id)
                    : undefined
                }
              />
            );
          })}
        </ul>
      </section>

      <hr className="workspace-connections-hairline border-0 border-t border-border" />

      <section aria-labelledby="workspace-connections-owner-integrations">
        <p id="workspace-connections-owner-integrations" className="hud-readout text-muted">
          Owner integrations
        </p>
        <p className="mt-1 text-xs text-muted">Send as you via OAuth. Not the same as agent-owned mail.</p>
        <ul className="mt-2 space-y-2">
          <li className="workspace-capability-row flex flex-col gap-3 border border-border bg-background p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 gap-3">
              <div className="workspace-capability-row__icon flex size-9 shrink-0 items-center justify-center border border-border">
                <Mail className="size-4 text-muted" />
              </div>
              <div className="min-w-0">
                <p className="hud-readout text-muted">Owner mail</p>
                <p className="mt-0.5 text-sm font-medium text-foreground">Gmail</p>
                <p className="mt-1 text-xs text-muted">
                  Gmail send is not available in this MVP. Approved drafts stay in the local outbox.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
              <span
                className={cn(
                  capabilityStatePillClass(gmail?.state ?? "not_configured"),
                  "text-[0.625rem]",
                )}
              >
                {capabilityStateLabel(gmail?.state ?? "not_configured")}
              </span>
              {desk.connections.composioConfigured && gmail?.state === "not_connected" ? (
                <Button
                  type="button"
                  size="sm"
                  className="rounded-none"
                  disabled={busy}
                  onClick={() => void connectGmail()}
                >
                  Connect Gmail
                </Button>
              ) : null}
            </div>
          </li>
        </ul>
      </section>

      <details className="rounded-none border border-border bg-background p-3">
        <summary className="cursor-pointer text-xs font-medium text-foreground">Advanced scopes</summary>
        <ul className="mt-2 space-y-2 text-xs text-muted">
          {desk.connections.scopes.map((scope) => (
            <li key={scope.role}>
              {scope.role}: {scope.tools.length ? scope.tools.join(", ") : "no team tools"} ({scope.session})
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}