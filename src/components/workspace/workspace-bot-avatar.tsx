"use client";

import { GrokBotFace, type GrokBotTone } from "@/components/grok-bot-face";

export function toneForRole(role: string): GrokBotTone {
  if (role === "orchestrator") return "gray-dark";
  if (role === "scout") return "orange";
  return "green";
}

function seedForRole(role: string): 0 | 1 | 2 {
  if (role === "orchestrator") return 0;
  if (role === "scout") return 1;
  return 2;
}

/** Round Grok bot avatar for workspace chrome (never hex-shaped). */
export function WorkspaceBotAvatar({ role, compact, mini }: { role: string; compact?: boolean; mini?: boolean }) {
  const size = mini ? 20 : compact ? 40 : 46;
  return (
    <div className="workspace-bot-avatar" aria-hidden data-testid="workspace-bot-avatar">
      <GrokBotFace size={size} seed={seedForRole(role)} lookBias="left" tone={toneForRole(role)} />
    </div>
  );
}

/** @deprecated Use WorkspaceBotAvatar — bots are round, not hex. */
export const WorkspaceBotHex = WorkspaceBotAvatar;