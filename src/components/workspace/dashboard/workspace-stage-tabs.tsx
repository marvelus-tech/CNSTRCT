"use client";

import type { DashboardStage, DashboardStageTab } from "@/lib/workspace-dashboard-metrics";
import { cn } from "@/lib/utils";

export function WorkspaceStageTabs({
  tabs,
  activeStage,
  onStageChange,
}: {
  tabs: DashboardStageTab[];
  activeStage: DashboardStage;
  onStageChange: (stage: DashboardStage) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Dashboard stages"
      className="workspace-ops-tablist--scroll workspace-dashboard-stage-tabs"
    >
      {tabs.map((tab) => {
        const selected = tab.id === activeStage;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`workspace-dashboard-stage-${tab.id}`}
            aria-selected={selected}
            aria-controls="workspace-dashboard-stage-detail"
            tabIndex={selected ? 0 : -1}
            className={cn("workspace-dashboard-stage-tab", selected && "workspace-dashboard-stage-tab--active")}
            onClick={() => onStageChange(tab.id)}
          >
            <span className="workspace-dashboard-stage-tab__label">{tab.label}</span>
            {tab.count !== undefined ? (
              <span className="workspace-dashboard-stage-tab__count">{tab.count}</span>
            ) : null}
            <span className="workspace-dashboard-stage-tab__meta">{tab.subtitle}</span>
          </button>
        );
      })}
    </div>
  );
}