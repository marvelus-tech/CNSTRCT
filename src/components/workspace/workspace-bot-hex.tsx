"use client";

import { GrokBotFace } from "@/components/grok-bot-face";

function fillClassForRole(role: string): string {
  if (role === "orchestrator") return "workspace-bot-hex__fill--orange";
  if (role === "scout") return "workspace-bot-hex__fill--blue";
  return "workspace-bot-hex__fill--green";
}

function seedForRole(role: string): 0 | 1 | 2 {
  if (role === "orchestrator") return 0;
  if (role === "scout") return 1;
  return 2;
}

export function WorkspaceBotHex({ role, compact, mini }: { role: string; compact?: boolean; mini?: boolean }) {
  const size = mini ? 20 : compact ? 40 : 46;
  return (
    <div className="workspace-bot-hex" aria-hidden>
      <GrokBotFace
        variant="hex"
        size={size}
        seed={seedForRole(role)}
        lookBias="left"
        discClassName={fillClassForRole(role)}
      />
    </div>
  );
}