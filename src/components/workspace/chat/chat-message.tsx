"use client";

import { WorkspaceBotAvatar } from "@/components/workspace/workspace-bot-avatar";

export function ChatUserMessage({ text }: { text: string }) {
  return (
    <p className="workspace-chat-bubble workspace-chat-bubble--user px-4 py-2.5 text-sm leading-6">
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
        <WorkspaceBotAvatar role={agentRole} mini />
        <span className="text-xs font-medium text-muted">{agentName}</span>
      </div>
      <div className="workspace-chat-bubble--assistant__body whitespace-pre-wrap">{text}</div>
    </article>
  );
}