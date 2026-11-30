import Link from "next/link";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceBotHex } from "@/components/workspace/workspace-bot-hex";
import {
  agentRoleLabel,
  computeWorkspaceUsage,
  type WorkspaceBillingStatus,
} from "@/components/workspace/workspace-utils";

function UsageMeter({ label, value }: { label: string; value: number }) {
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

export function TeamPanel({
  desk,
  billing,
}: {
  desk: DeskPayload;
  billing: WorkspaceBillingStatus | null;
}) {
  const usage = computeWorkspaceUsage(desk, billing);
  const creditLabel = usage.useAccountCredits
    ? `${usage.tokensUsed.toLocaleString()} of ${usage.tokenCap.toLocaleString()} agent-work credits`
    : `${usage.tokensUsed.toLocaleString()} tokens across the workspace`;

  return (
    <section className="rounded-none border border-border bg-card p-4">
      <h2 className="font-medium">Team</h2>
      <div className="mt-3 space-y-3">
        <UsageMeter label={`Agent-work credits · ${creditLabel}`} value={usage.tokenPct} />
        {usage.tokenCapReached ? (
          <p className="text-xs text-muted">
            Credit cap reached.{" "}
            <Link href="/checkout" className="underline">
              Upgrade
            </Link>
          </p>
        ) : null}
      </div>
      <ul className="mt-4 space-y-3">
        {desk.agents.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <WorkspaceBotHex role={item.role} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted">{item.status}</p>
              </div>
            </div>
            <p className="shrink-0 text-right text-xs uppercase tracking-wide text-muted">{agentRoleLabel(item)}</p>
          </li>
        ))}
      </ul>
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
    </section>
  );
}