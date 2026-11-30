"use client";

import { BusinessHexMark } from "@/components/business-hex-mark";
import { GrokBotFace } from "@/components/grok-bot-face";

function discClassForRole(role: string): string {
  if (role === "orchestrator") return "grok-bot-face__disc--orange";
  if (role === "scout") return "grok-bot-face__disc--blue";
  return "grok-bot-face__disc--green";
}

function seedForRole(role: string): 0 | 1 | 2 {
  if (role === "orchestrator") return 0;
  if (role === "scout") return 1;
  return 2;
}

export function WorkspaceBotHex({ role, compact }: { role: string; compact?: boolean }) {
  const size = compact ? 40 : 46;
  return (
    <div className="workspace-bot-hex" aria-hidden>
      <BusinessHexMark className="workspace-bot-hex__shape" shapeClassName="bizos-hex-shape--black" aria-hidden />
      <div className="workspace-bot-hex__face">
        <GrokBotFace
          size={size}
          seed={seedForRole(role)}
          lookBias="left"
          discClassName={discClassForRole(role)}
        />
      </div>
    </div>
  );
}