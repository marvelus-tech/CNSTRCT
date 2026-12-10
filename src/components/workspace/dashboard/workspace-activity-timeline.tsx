import type { TimelineDayBar } from "@/lib/workspace-dashboard-metrics";
import { WorkspaceSoftCard, WorkspaceSectionHeader } from "@/components/workspace/layout";
import { CalendarRange } from "lucide-react";
import { cn } from "@/lib/utils";

const SEGMENT_CLASS: Record<TimelineDayBar["segments"][number]["tone"], string> = {
  neutral: "workspace-dashboard-timeline__seg--neutral",
  positive: "workspace-dashboard-timeline__seg--positive",
  active: "workspace-dashboard-timeline__seg--active",
  warning: "workspace-dashboard-timeline__seg--warning",
};

export function WorkspaceActivityTimeline({ days }: { days: TimelineDayBar[] }) {
  return (
    <WorkspaceSoftCard padded className="workspace-dashboard-timeline">
      <WorkspaceSectionHeader
        title="Activity"
        subtitle="Last 14 days"
        icon={<CalendarRange aria-hidden />}
      />
      <div className="workspace-dashboard-timeline__chart" aria-hidden>
        {days.map((day) => (
          <div key={day.dayKey} className="workspace-dashboard-timeline__day">
            <div className="workspace-dashboard-timeline__bars">
              {day.segments.length === 0 ? (
                <span className="workspace-dashboard-timeline__empty" />
              ) : (
                day.segments.map((seg, i) => (
                  <span
                    key={`${day.dayKey}-${i}`}
                    className={cn("workspace-dashboard-timeline__seg", SEGMENT_CLASS[seg.tone])}
                  />
                ))
              )}
            </div>
            <span className="workspace-dashboard-timeline__label">{day.label}</span>
          </div>
        ))}
      </div>
      <p className="sr-only">
        Timeline of leads, tasks, audit events, and revenue over the last two weeks. Bars use color to show activity
        type.
      </p>
    </WorkspaceSoftCard>
  );
}