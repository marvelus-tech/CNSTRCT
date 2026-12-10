import type { DeskPayload } from "@/lib/desk";
import {
  WorkspaceDataTableGeneric,
  WorkspaceEmptyState,
  WorkspacePage,
  WorkspaceSectionHeader,
  WorkspaceSoftCard,
} from "@/components/workspace/layout";
import { ScrollText } from "lucide-react";

export function AuditPanel({ desk }: { desk: DeskPayload }) {
  return (
    <WorkspacePage data-testid="workspace-audit-panel">
      <WorkspaceSectionHeader
        title="Audit"
        subtitle="Tool calls, decisions, and crew activity for this business."
        count={desk.audit.length}
        icon={<ScrollText aria-hidden />}
      />
      <WorkspaceSoftCard padded>
        {desk.audit.length === 0 ? (
          <WorkspaceEmptyState
            title="No audit events yet"
            body="When agents use tools or you approve work, a line appears here."
          />
        ) : (
          <WorkspaceDataTableGeneric
            className="mt-1"
            rows={desk.audit}
            getRowKey={(event) => event.id}
            columns={[
              {
                id: "summary",
                header: "Event",
                cell: (event) => (
                  <div>
                    <p className="workspace-data-table__primary">{event.summary}</p>
                    {event.refId ? (
                      <p className="workspace-data-table__secondary">{event.refId}</p>
                    ) : null}
                  </div>
                ),
              },
              {
                id: "actor",
                header: "Actor",
                cell: (event) => (
                  <span className="text-sm text-muted">{event.actor || "system"}</span>
                ),
              },
              {
                id: "when",
                header: "When",
                headerClassName: "workspace-data-table__metric-head",
                className: "workspace-data-table__metric-cell text-muted font-normal",
                cell: (event) => new Date(event.createdAt).toLocaleString(),
              },
            ]}
          />
        )}
      </WorkspaceSoftCard>
    </WorkspacePage>
  );
}