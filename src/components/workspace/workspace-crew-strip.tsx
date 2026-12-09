import type { DeskPayload } from "@/lib/desk";
import { GrokBotFace } from "@/components/grok-bot-face";
import { WorkspaceBotAvatar } from "@/components/workspace/workspace-bot-avatar";
import { computeWorkspaceUsage, type WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";

export function WorkspaceCrewStrip({
  desk,
  billing,
}: {
  desk: DeskPayload;
  billing: WorkspaceBillingStatus | null;
}) {
  const usage = computeWorkspaceUsage(desk, billing);

  return (
    <div
      className="workspace-crew-strip flex items-center justify-between gap-3 border-b border-border px-4 py-2 md:hidden"
      aria-label="Crew credits snapshot"
    >
      <ul className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
        {desk.agents.map((agent) => (
          <li key={agent.id} title={agent.name}>
            <WorkspaceBotAvatar role={agent.role} mini />
          </li>
        ))}
        <li title="Mira · Coming soon">
          <div className="workspace-bot-avatar" aria-hidden>
            <GrokBotFace size={20} seed={2} lookBias="left" tone="gray-mid" />
          </div>
        </li>
      </ul>
      <p className="shrink-0 text-[0.6875rem] text-muted">Credits {usage.tokenPct}%</p>
    </div>
  );
}