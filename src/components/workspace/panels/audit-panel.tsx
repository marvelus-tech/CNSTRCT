import type { DeskPayload } from "@/lib/desk";

export function AuditPanel({ desk }: { desk: DeskPayload }) {
  return (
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
  );
}