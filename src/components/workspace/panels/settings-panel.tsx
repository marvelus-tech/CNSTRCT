import type { DeskPayload } from "@/lib/desk";
import { ConnectionsPanel } from "@/components/workspace/panels/connections-panel";
import { WorkspaceDangerZone } from "@/components/workspace/panels/workspace-danger-zone";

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
    <div className="space-y-8">
      <header>
        <h2 className="text-base font-medium">Settings</h2>
        <p className="mt-1 text-sm text-muted">Connections, model, and business controls for this workspace.</p>
      </header>
      <ConnectionsPanel desk={desk} businessId={businessId} busy={busy} onError={onError} onBusy={onBusy} />
      <section aria-labelledby="workspace-settings-danger">
        <h3 id="workspace-settings-danger" className="hud-readout text-muted">
          Danger zone
        </h3>
        <WorkspaceDangerZone
          businessId={businessId}
          businessName={desk.business?.name ?? "this business"}
          onError={onError}
        />
      </section>
    </div>
  );
}