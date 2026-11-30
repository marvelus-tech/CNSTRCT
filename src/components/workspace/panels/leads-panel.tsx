import type { DeskPayload } from "@/lib/desk";

export function LeadsPanel({ desk }: { desk: DeskPayload }) {
  return (
    <ul className="space-y-3 text-sm">
      {desk.leads.map((lead) => (
        <li key={lead.id}>
          <p className="font-medium">
            {lead.name} <span className="font-normal text-muted">({lead.source})</span>
          </p>
          <p className="text-muted">
            {lead.service} at {lead.address}
          </p>
        </li>
      ))}
      {desk.leads.length === 0 ? (
        <li className="text-muted">
          <p className="hud-readout text-muted">Leads</p>
          <p className="mt-1 text-sm">No requests yet. The public form adds them here.</p>
        </li>
      ) : null}
    </ul>
  );
}