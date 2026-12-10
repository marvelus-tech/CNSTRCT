import type { DeskPayload } from "@/lib/desk";
import { ConnectionsPanel } from "@/components/workspace/panels/connections-panel";
import { WorkspaceDangerZone } from "@/components/workspace/panels/workspace-danger-zone";
import { WorkspacePage, WorkspaceSectionHeader } from "@/components/workspace/layout";
import { Settings } from "lucide-react";

export function SettingsPanel({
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
  return (
    <WorkspacePage data-testid="workspace-settings-content">
      <WorkspaceSectionHeader
        title="Settings"
        subtitle="Connections, model, and business controls for this workspace."
        icon={<Settings aria-hidden />}
      />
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
        />
      </section>
    </WorkspacePage>
  );
}