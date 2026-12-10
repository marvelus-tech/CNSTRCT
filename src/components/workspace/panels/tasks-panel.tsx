import type { DeskPayload } from "@/lib/desk";
import type { TaskStatus } from "@/lib/types";
import {
  WorkspaceDataTableInitials,
  WorkspaceEmptyState,
  WorkspacePage,
  WorkspaceSectionHeader,
  WorkspaceSoftCard,
} from "@/components/workspace/layout";
import { ListChecks } from "lucide-react";

const STATUS_LABEL: Record<TaskStatus, string> = {
  queued: "Queued",
  running: "Running",
  waiting_approval: "Waiting approval",
  reported: "Reported",
  cancelled: "Cancelled",
  failed: "Failed",
};

const STATUS_CHIP: Record<TaskStatus, string> = {
  queued: "workspace-stage-chip workspace-stage-chip--pipeline",
  running: "workspace-stage-chip workspace-stage-chip--pipeline",
  waiting_approval: "workspace-stage-chip workspace-stage-chip--stalled",
  reported: "workspace-stage-chip workspace-stage-chip--revenue",
  cancelled: "workspace-stage-chip workspace-stage-chip--spent",
  failed: "workspace-stage-chip workspace-stage-chip--stalled",
};

function TaskStatusChip({ status }: { status: TaskStatus }) {
  return <span className={STATUS_CHIP[status]}>{STATUS_LABEL[status]}</span>;
}

export function TasksPanel({ desk }: { desk: DeskPayload }) {
  const agentsById = new Map(desk.agents.map((agent) => [agent.id, agent]));
  const orchestrator =
    desk.agents.find((a) => a.role === "orchestrator")?.name ?? "Bizzie";
  const running = desk.tasks.filter((t) => t.status === "running").length;
  const waiting = desk.tasks.filter((t) => t.status === "waiting_approval").length;
  const summary =
    desk.tasks.length === 0
      ? undefined
      : [
          running > 0 ? `${running} running` : null,
          waiting > 0 ? `${waiting} waiting` : null,
        ]
          .filter(Boolean)
          .join(" · ");

  return (
    <WorkspacePage data-testid="workspace-tasks-panel">
      <WorkspaceSectionHeader
        title="Tasks"
        subtitle={`Delegated work across your crew. Message ${orchestrator} in chat to assign new tasks.`}
        count={desk.tasks.length}
        summary={summary}
        icon={<ListChecks aria-hidden />}
      />
      {desk.tasks.length === 0 ? (
        <WorkspaceSoftCard padded>
          <WorkspaceEmptyState
            title="No delegated tasks yet"
            body="When Bizzie or a specialist queues work, it shows here with status and reports."
          />
        </WorkspaceSoftCard>
      ) : (
        <ul className="flex list-none flex-col gap-3 p-0 m-0">
          {desk.tasks.map((task) => {
            const specialist = agentsById.get(task.toAgentId);
            const from = agentsById.get(task.fromAgentId);
            const initials = specialist?.name ?? "SP";
            return (
              <li key={task.id}>
                <WorkspaceSoftCard padded className="space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <WorkspaceDataTableInitials label={initials} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {specialist?.name ?? "Specialist"}
                        <span className="font-normal text-muted">
                          {" "}
                          · {specialist?.role ?? "specialist"}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        From {from?.name ?? "Chief of staff"} · updated{" "}
                        {new Date(task.updatedAt).toLocaleString()}
                      </p>
                    </div>
                    <TaskStatusChip status={task.status} />
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">{task.instruction}</p>
                  {task.report ? (
                    <p className="border-t border-border/60 pt-2 text-xs leading-relaxed text-muted">
                      Report: {task.report.slice(0, 280)}
                    </p>
                  ) : null}
                </WorkspaceSoftCard>
              </li>
            );
          })}
        </ul>
      )}
    </WorkspacePage>
  );
}