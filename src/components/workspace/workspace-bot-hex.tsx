"use client";

import { GrokBotFace, type GrokBotTone } from "@/components/grok-bot-face";

export function toneForRole(role: string): GrokBotTone {
  if (role === "orchestrator") return "orange";
  if (role === "scout") return "gray-mid";
  return "green";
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
        tone={toneForRole(role)}
      />
    </div>
  );
}