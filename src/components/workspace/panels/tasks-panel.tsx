import type { DeskPayload } from "@/lib/desk";
import type { TaskStatus } from "@/lib/types";

const STATUS_LABEL: Record<TaskStatus, string> = {
  queued: "Queued",
  running: "Running",
  waiting_approval: "Waiting approval",
  reported: "Reported",
  cancelled: "Cancelled",
  failed: "Failed",
};

export function TasksPanel({ desk }: { desk: DeskPayload }) {
  const agentsById = new Map(desk.agents.map((agent) => [agent.id, agent]));

  return (
    <div>
      <p className="text-xs text-muted">
        Delegated work across your crew. Message {agentsById.get(
          desk.agents.find((a) => a.role === "orchestrator")?.id ?? "",
        )?.name ?? "Bizzie"}{" "}
        to assign new tasks.
      </p>
      <ul className="mt-3 space-y-3">
        {desk.tasks.map((task) => {
          const specialist = agentsById.get(task.toAgentId);
          const from = agentsById.get(task.fromAgentId);
          return (
            <li key={task.id} className="rounded-none border border-border p-3 text-sm">
              <p className="font-medium">
                {STATUS_LABEL[task.status]}{" "}
                <span className="font-normal text-muted">
                  · {specialist?.name ?? "Specialist"} ({specialist?.role ?? "specialist"})
                </span>
              </p>
              <p className="mt-1 text-xs text-muted">
                From {from?.name ?? "Chief of staff"} · updated {new Date(task.updatedAt).toLocaleString()}
              </p>
              <p className="mt-2 text-sm">{task.instruction}</p>
              {task.report ? (
                <p className="mt-2 border-t border-border pt-2 text-xs text-muted">Report: {task.report.slice(0, 280)}</p>
              ) : null}
            </li>
          );
        })}
        {desk.tasks.length === 0 ? (
          <li className="text-muted">
            <p className="hud-readout text-muted">Tasks</p>
            <p className="mt-1 text-sm">No delegated tasks yet.</p>
          </li>
        ) : null}
      </ul>
    </div>
  );
}