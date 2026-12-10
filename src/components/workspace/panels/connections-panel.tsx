"use client";

import type { DeskPayload } from "@/lib/desk";
import { WorkspaceCapabilityRow } from "@/components/workspace/workspace-capability-row";
import { WorkspaceModelProviderRow } from "@/components/workspace/workspace-model-provider-row";
import {
  AGENT_CAPABILITY_META,
  capabilityPrimaryCta,
  type AgentCapabilityId,
} from "@/components/workspace/workspace-connections-catalog";
import type { OwnerIntegrationCatalogId } from "@/lib/owner-integrations";
import { WorkspaceSectionHeader, WorkspaceSoftCard } from "@/components/workspace/layout";
import { Bot, Cpu, Mail, Search, BookOpen, Globe, Plug } from "lucide-react";

const OWNER_INTEGRATION_ICONS: Record<
  OwnerIntegrationCatalogId,
  React.ComponentType<{ className?: string }>
> = {
  gmail: Mail,
  prospecting: Search,
  web_research: BookOpen,
  meta_facebook: Globe,
};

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

  function ownerIntegrationAction(id: OwnerIntegrationCatalogId) {
    if (id === "gmail") return () => void connectGmail();
    return undefined;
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
    <div className="workspace-connections-panel flex flex-col gap-4 text-sm">
      <WorkspaceSoftCard padded>
        <section aria-labelledby="workspace-connections-ai-model">
          <WorkspaceSectionHeader
            id="workspace-connections-ai-model"
            title="AI model"
            icon={<Cpu aria-hidden />}
          />
          <ul className="workspace-capability-list mt-3">
            <WorkspaceModelProviderRow provider={desk.modelProvider} />
          </ul>
        </section>
      </WorkspaceSoftCard>

      <WorkspaceSoftCard padded>
        <section aria-labelledby="workspace-connections-agent-capabilities">
          <WorkspaceSectionHeader
            id="workspace-connections-agent-capabilities"
            title="Agent capabilities"
            icon={<Bot aria-hidden />}
          />
          <ul className="workspace-capability-list mt-3">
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
                    capabilityPrimaryCta(cap.state) ? () => void configureCapability(cap.id) : undefined
                  }
                />
              );
            })}
          </ul>
        </section>
      </WorkspaceSoftCard>

      <WorkspaceSoftCard padded>
        <section aria-labelledby="workspace-connections-owner-integrations">
          <WorkspaceSectionHeader
            id="workspace-connections-owner-integrations"
            title="Owner integrations"
            subtitle="Send as you via OAuth. Not the same as agent-owned mail."
            icon={<Plug aria-hidden />}
          />
          <ul className="workspace-capability-list mt-3">
            {desk.connections.ownerIntegrations.map((row) => {
              const cta = row.connectable ? capabilityPrimaryCta(row.state) : null;
              const showConnect =
                row.id === "gmail" && desk.connections.composioConfigured && cta && row.state !== "connected";
              return (
                <WorkspaceCapabilityRow
                  key={row.id}
                  kicker={row.kicker}
                  title={row.title}
                  summary={row.summary}
                  state={row.state}
                  icon={OWNER_INTEGRATION_ICONS[row.id]}
                  busy={busy}
                  onPrimaryAction={showConnect ? ownerIntegrationAction(row.id) : undefined}
                />
              );
            })}
          </ul>
        </section>
      </WorkspaceSoftCard>

      <details className="workspace-connections-advanced workspace-soft-card workspace-soft-card--pad">
        <summary className="workspace-connections-advanced__summary">Advanced scopes</summary>
        <ul className="workspace-connections-advanced__list text-xs text-muted">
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