import type { DashboardSummaryMetric } from "@/lib/workspace-dashboard-metrics";
import { WorkspaceSoftCard } from "@/components/workspace/layout";
import { cn } from "@/lib/utils";

const TONE_CHIP: Record<DashboardSummaryMetric["tone"], string> = {
  neutral: "workspace-stage-chip--spent",
  positive: "workspace-stage-chip--revenue",
  active: "workspace-stage-chip--pipeline",
  warning: "workspace-stage-chip--stalled",
};

export function WorkspaceSummaryCard({ metrics }: { metrics: DashboardSummaryMetric[] }) {
  return (
    <WorkspaceSoftCard padded className="workspace-dashboard-summary">
      <div className="workspace-dashboard-summary__legend" role="list" aria-label="Executive summary legend">
        {metrics.map((metric) => (
          <span
            key={metric.id}
            role="listitem"
            className={cn("workspace-stage-chip", TONE_CHIP[metric.tone])}
          >
            {metric.label}
          </span>
        ))}
      </div>
      <div className="workspace-dashboard-summary__grid">
        {metrics.map((metric) => (
          <article key={metric.id} className="workspace-dashboard-summary__metric">
            <p className="workspace-dashboard-summary__label">{metric.label}</p>
            <p className={cn("workspace-display-metric", "workspace-dashboard-summary__value")}>{metric.value}</p>
            <p className="workspace-dashboard-summary__hint">{metric.hint}</p>
          </article>
        ))}
      </div>
    </WorkspaceSoftCard>
  );
}