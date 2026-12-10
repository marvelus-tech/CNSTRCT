"use client";

import { GrokBotFace } from "@/components/grok-bot-face";

const FAB_FACE_PX = 48;

/** Bizzie gray-dark face with a small chat bubble badge (FAB artwork only). */
export function WorkspaceChatFabVisual() {
  return (
    <span className="workspace-chat-fab__visual" aria-hidden>
      <GrokBotFace size={FAB_FACE_PX} seed={0} lookBias="left" tone="gray-dark" />
      <svg
        className="workspace-chat-fab__bubble"
        width={20}
        height={18}
        viewBox="0 0 20 18"
        focusable="false"
        aria-hidden
      >
        <path
          className="workspace-chat-fab__bubble-body"
          d="M5 1.5h10a2.5 2.5 0 0 1 2.5 2.5v5.5a2.5 2.5 0 0 1-2.5 2.5H9.2L6 16.2V12H5a2.5 2.5 0 0 1-2.5-2.5V4A2.5 2.5 0 0 1 5 1.5z"
        />
        <circle className="workspace-chat-fab__bubble-dot" cx="7.2" cy="7.2" r="1.25" />
        <circle className="workspace-chat-fab__bubble-dot" cx="10" cy="7.2" r="1.25" />
        <circle className="workspace-chat-fab__bubble-dot" cx="12.8" cy="7.2" r="1.25" />
      </svg>
    </span>
  );
}