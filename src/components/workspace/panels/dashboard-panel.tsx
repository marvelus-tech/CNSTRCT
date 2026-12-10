"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { DeskPayload } from "@/lib/desk";
import {
  buildActivityTimeline,
  buildStageTableRows,
  buildStageTabs,
  buildSummaryMetrics,
  DASHBOARD_STAGE_ORDER,
  parseDashboardStageParam,
  type DashboardStage,
} from "@/lib/workspace-dashboard-metrics";
import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import { WorkspacePage } from "@/components/workspace/layout";
import { WorkspaceSummaryCard } from "@/components/workspace/dashboard/workspace-summary-card";
import { WorkspaceStageTabs } from "@/components/workspace/dashboard/workspace-stage-tabs";
import { WorkspaceStageDetail } from "@/components/workspace/dashboard/workspace-stage-detail";
import { WorkspaceActivityTimeline } from "@/components/workspace/dashboard/workspace-activity-timeline";

function defaultStage(): DashboardStage {
  return "pipeline";
}

export function DashboardPanel({
  desk,
  billing,
  initialStage,
}: {
  desk: DeskPayload;
  billing: WorkspaceBillingStatus | null;
  initialStage?: DashboardStage | null;
}) {
  const [stage, setStage] = useState<DashboardStage>(initialStage ?? defaultStage());

  useEffect(() => {
    if (initialStage) setStage(initialStage);
  }, [initialStage]);

  const syncUrl = useCallback((nextStage: DashboardStage) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.hash = "dashboard";
    url.searchParams.set("stage", nextStage);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fromQuery = parseDashboardStageParam(new URLSearchParams(window.location.search).get("stage"));
    if (fromQuery) setStage(fromQuery);
  }, []);

  const onStageChange = useCallback(
    (next: DashboardStage) => {
      setStage(next);
      syncUrl(next);
    },
    [syncUrl],
  );

  const summaryMetrics = useMemo(() => buildSummaryMetrics(desk, billing), [desk, billing]);
  const stageTabs = useMemo(() => buildStageTabs(desk), [desk]);
  const tableRows = useMemo(() => buildStageTableRows(desk, stage), [desk, stage]);
  const timeline = useMemo(() => buildActivityTimeline(desk), [desk]);
  const activeTab = stageTabs.find((t) => t.id === stage) ?? stageTabs[0];

  return (
    <WorkspacePage wide data-testid="workspace-dashboard-panel">
      <WorkspaceSummaryCard metrics={summaryMetrics} />
      <WorkspaceStageTabs tabs={stageTabs} activeStage={stage} onStageChange={onStageChange} />
      <div className="workspace-dashboard-detail-layout">
        <WorkspaceStageDetail
          stage={stage}
          rows={tableRows}
          summary={activeTab?.summary}
          count={activeTab?.count}
        />
        <WorkspaceActivityTimeline days={timeline} />
      </div>
    </WorkspacePage>
  );
}

export { DASHBOARD_STAGE_ORDER };