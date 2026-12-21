"use client";

import { useState } from "react";
import type { DeskPayload } from "@/lib/desk";
import { ConnectionsPanel } from "@/components/workspace/panels/connections-panel";
import { WorkspaceDangerZone } from "@/components/workspace/panels/workspace-danger-zone";
import { WorkspacePage, WorkspaceSectionHeader, WorkspaceSoftCard } from "@/components/workspace/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings } from "lucide-react";

export function SettingsPanel({
  desk,
  businessId,
  busy,
  onError,
  onBusy,
  onHaltDeskPolling,
  onBusinessRenamed,
}: {
  desk: DeskPayload;
  businessId: string;
  busy: boolean;
  onError: (message: string) => void;
  onBusy: (value: boolean) => void;
  onHaltDeskPolling?: () => void;
  onBusinessRenamed?: () => void;
}) {
  const [nameDraft, setNameDraft] = useState(desk.business?.name ?? "");
  const [nameMessage, setNameMessage] = useState("");

  async function saveBusinessName() {
    const trimmed = nameDraft.trim();
    if (trimmed.length < 2) {
      setNameMessage("Name must be at least 2 characters.");
      return;
    }
    onBusy(true);
    onError("");
    setNameMessage("");
    const response = await fetch(`/api/businesses/${encodeURIComponent(businessId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed }),
    });
    const json = (await response.json().catch(() => null)) as { error?: string } | null;
    onBusy(false);
    if (!response.ok) {
      setNameMessage(json?.error || "Could not update name.");
      return;
    }
    setNameMessage("Saved.");
    onBusinessRenamed?.();
  }

  return (
    <WorkspacePage data-testid="workspace-settings-content">
      <WorkspaceSectionHeader
        title="Settings"
        subtitle="Connections, model, and business controls for this workspace."
        icon={<Settings aria-hidden />}
      />
      <WorkspaceSoftCard padded className="mb-6">
        <h3 className="text-sm font-semibold text-foreground">Business name</h3>
        <p className="mt-1 text-xs text-muted">Shown in your Cmd center, workspace header, and customer site.</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} className="sm:flex-1" />
          <Button type="button" variant="outline" disabled={busy} onClick={() => void saveBusinessName()}>
            Save name
          </Button>
        </div>
        {nameMessage ? <p className="mt-2 text-xs text-muted">{nameMessage}</p> : null}
      </WorkspaceSoftCard>
      <ConnectionsPanel desk={desk} businessId={businessId} busy={busy} onError={onError} onBusy={onBusy} />
      <section aria-labelledby="workspace-settings-danger">
        <WorkspaceSectionHeader
          id="workspace-settings-danger"
          title="Danger zone"
          subtitle="Permanent actions for this business."
        />
        <WorkspaceDangerZone
          businessId={businessId}
          businessName={desk.business?.name ?? "this business"}
          onError={onError}
          onHaltDeskPolling={onHaltDeskPolling}
        />
      </section>
    </WorkspacePage>
  );
}