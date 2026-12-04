"use client";

import { WorkspaceBotHex } from "@/components/workspace/workspace-bot-hex";

export function ChatUserMessage({ text }: { text: string }) {
  return (
    <p className="workspace-chat-bubble workspace-chat-bubble--user ml-auto max-w-[85%] px-4 py-2.5 text-sm leading-6">
      {text}
    </p>
  );
}

export function ChatAssistantMessage({
  text,
  agentName,
  agentRole,
}: {
  text: string;
  agentName: string;
  agentRole: string;
}) {
  return (
    <article className="workspace-chat-bubble workspace-chat-bubble--assistant">
      <div className="mb-2 flex items-center gap-2">
        <WorkspaceBotHex role={agentRole} mini />
        <span className="text-xs font-medium text-muted">{agentName}</span>
      </div>
      <div className="workspace-chat-bubble--assistant__body whitespace-pre-wrap">{text}</div>
    </article>
  );
}