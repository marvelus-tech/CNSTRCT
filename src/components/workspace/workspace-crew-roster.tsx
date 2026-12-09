import Link from "next/link";
import { GrokBotFace } from "@/components/grok-bot-face";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceBotAvatar } from "@/components/workspace/workspace-bot-avatar";
import {
  agentRoleLabel,
  computeWorkspaceUsage,
  type WorkspaceBillingStatus,
} from "@/components/workspace/workspace-utils";

export function WorkspaceUsageMeter({ label, value }: { label: string; value: number }) {
  return (
    <div className="workspace-usage-meter">
      <div className="mb-1 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="workspace-usage-meter__track">
        <div className="workspace-usage-meter__fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function WorkspaceCrewRoster({
  desk,
  billing,
  orchestratorId,
}: {
  desk: DeskPayload;
  billing: WorkspaceBillingStatus | null;
  orchestratorId: string;
}) {
  const usage = computeWorkspaceUsage(desk, billing);
  const creditLabel = usage.useAccountCredits
    ? `${usage.tokensUsed.toLocaleString()} of ${usage.tokenCap.toLocaleString()} agent-work credits`
    : `${usage.tokensUsed.toLocaleString()} tokens across the workspace`;

  return (
  <>
      <WorkspaceUsageMeter label={`Agent-work credits · ${creditLabel}`} value={usage.tokenPct} />
      {usage.tokenCapReached ? (
        <p className="text-xs text-muted">
          Credit cap reached.{" "}
          <Link href="/checkout" className="underline">
            Upgrade
          </Link>
        </p>
      ) : null}
      <ul className="mt-3 space-y-3">
        {desk.agents.map((item) => {
          const isOrchestrator = item.id === orchestratorId;
          const roleLabel = isOrchestrator ? "Command" : agentRoleLabel(item);
          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3"
              aria-disabled={!isOrchestrator}
              title={isOrchestrator ? undefined : "Messages go to your chief of staff only"}
            >
              <div className="flex min-w-0 items-center gap-3">
                <WorkspaceBotAvatar role={item.role} mini />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted">{item.status}</p>
                </div>
              </div>
              <p className="shrink-0 text-right text-xs uppercase tracking-wide text-muted">{roleLabel}</p>
            </li>
          );
        })}
        <li
          className="flex items-center justify-between gap-3"
          aria-disabled
          title="Mira is not available yet"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="workspace-bot-avatar" aria-hidden>
              <GrokBotFace size={20} seed={2} lookBias="left" tone="gray-mid" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">Mira</p>
              <p className="text-xs text-muted">Coming soon</p>
            </div>
          </div>
          <p className="shrink-0 text-right text-xs uppercase tracking-wide text-muted">Marketing</p>
        </li>
      </ul>
      <p className="mt-2 text-xs text-muted">Extra bots will be available as a paid add-on later.</p>
      {desk.tasks.length ? (
        <ul className="mt-4 space-y-2 border-t border-border pt-3 text-xs text-muted">
          {desk.tasks.slice(0, 4).map((task) => (
            <li key={task.id}>
              Task {task.status.replaceAll("_", " ")}: {task.instruction.slice(0, 80)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-muted">No delegated tasks yet.</p>
      )}
    </>
  );
}