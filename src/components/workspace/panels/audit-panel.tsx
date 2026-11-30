import type { DeskPayload } from "@/lib/desk";
import { WorkspaceDangerZone } from "@/components/workspace/panels/workspace-danger-zone";

export function AuditPanel({
  desk,
  businessId,
  onError,
}: {
  desk: DeskPayload;
  businessId: string;
  onError: (message: string) => void;
}) {
  return (
    <>
      <ul className="space-y-2 text-xs text-muted">
        {desk.audit.length ? (
          desk.audit.map((event) => (
            <li key={event.id}>
              {event.summary}
              {event.refId ? ` [${event.refId}]` : ""}
            </li>
          ))
        ) : (
          <li>
            <p className="hud-readout text-muted">Audit</p>
            <p className="mt-1 text-sm">No audit events yet.</p>
          </li>
        )}
      </ul>
      <WorkspaceDangerZone
        businessId={businessId}
        businessName={desk.business?.name ?? "this business"}
        onError={onError}
      />
    </>
  );
}