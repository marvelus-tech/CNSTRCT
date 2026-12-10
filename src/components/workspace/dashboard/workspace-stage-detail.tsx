import type { DashboardStage, DashboardTableRow } from "@/lib/workspace-dashboard-metrics";
import {
  WorkspaceDataTable,
  WorkspaceEmptyState,
  WorkspaceSectionHeader,
  WorkspaceSoftCard,
} from "@/components/workspace/layout";
import { LayoutList } from "lucide-react";

const STAGE_TITLE: Record<DashboardStage, string> = {
  pipeline: "Pipeline",
  outreach: "Outreach",
  content: "Content",
  operations: "Operations",
  approvals: "Approvals",
  revenue: "Revenue",
};

const STAGE_SUBTITLE: Record<DashboardStage, string> = {
  pipeline: "Leads and deal value",
  outreach: "Tasks tied to contact and follow-up",
  content: "Drafts, pins, and publishing work",
  operations: "Queued and running work",
  approvals: "Cards and tasks waiting on you",
  revenue: "Ledger entries and won deals",
};

const METRIC_HEADER: Record<DashboardStage, string> = {
  pipeline: "Value",
  outreach: "Updated",
  content: "Updated",
  operations: "Updated",
  approvals: "Status",
  revenue: "Amount",
};

export function WorkspaceStageDetail({
  stage,
  rows,
  summary,
  count,
}: {
  stage: DashboardStage;
  rows: DashboardTableRow[];
  summary?: string;
  count?: number;
}) {
  return (
    <WorkspaceSoftCard padded id="workspace-dashboard-stage-detail" role="tabpanel">
      <WorkspaceSectionHeader
        title={STAGE_TITLE[stage]}
        subtitle={STAGE_SUBTITLE[stage]}
        count={count}
        summary={summary}
        icon={<LayoutList aria-hidden />}
      />
      {rows.length === 0 ? (
        <WorkspaceEmptyState
          title="Nothing here yet"
          body={
            stage === "pipeline"
              ? "Leads show up as your crew finds opportunities. Ask Bizzie in chat to qualify a lead and set deal value."
              : stage === "revenue"
                ? "Revenue appears when a lead is marked won with a deal value, or when a ledger line is recorded."
                : "Activity in this lane will show here as your crew runs work."
          }
        />
      ) : (
        <WorkspaceDataTable
          rows={rows.map((row) => ({
            authorInitials: row.authorInitials,
            primary: row.primary,
            secondary: row.secondary,
            metric: row.metric,
          }))}
          getRowKey={(row, index) => rows[index]?.id ?? `row-${index}`}
          metricHeader={METRIC_HEADER[stage]}
          className="mt-4"
        />
      )}
    </WorkspaceSoftCard>
  );
}