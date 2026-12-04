"use client";

import type { DeskPayload } from "@/lib/desk";
import { ChatActivityLine } from "@/components/workspace/chat/chat-activity-line";
import { ChatApprovalCard } from "@/components/workspace/chat/chat-approval-card";
import { ChatConnectionCard } from "@/components/workspace/chat/chat-connection-card";
import { ChatRail } from "@/components/workspace/chat/chat-rail";
import { ChatAssistantMessage, ChatUserMessage } from "@/components/workspace/chat/chat-message";

export function ChatRowView({
  row,
  desk,
  businessId,
  agentName,
  agentRole,
  busy,
  onDecide,
}: {
  row: DeskPayload["agents"][number]["rows"][number];
  desk: DeskPayload;
  businessId: string;
  agentName: string;
  agentRole: string;
  busy: boolean;
  onDecide: (id: string, decision: "allow" | "deny" | "edit", draft?: Record<string, string>) => void;
}) {
  if (row.kind === "message") {
    const mine = row.body.role === "user";
    const text = String(row.body.text ?? "");
    if (mine) {
      return (
        <ChatRail align="user">
          <ChatUserMessage text={text} />
        </ChatRail>
      );
    }
    return (
      <ChatRail align="bot">
        <ChatAssistantMessage text={text} agentName={agentName} agentRole={agentRole} />
      </ChatRail>
    );
  }
  if (row.kind === "tool-call" && (row.body.status === "done" || row.body.status === "error")) return null;
  if (row.kind === "tool-call" || row.kind === "tool-result" || row.kind === "event" || row.kind === "notice") {
    const label =
      row.kind === "event"
        ? String(row.body.text ?? "Routine")
        : row.kind === "notice"
          ? String(row.body.text ?? "")
          : `${String(row.body.name || row.body.tool || "tool")} · ${String(row.body.status || row.body.summary || "")}`;
    return (
      <ChatRail align="bot" compact>
        <ChatActivityLine label={label} />
      </ChatRail>
    );
  }
  if (row.kind === "card") {
    if (row.body.card === "connection_needed") {
      return (
        <ChatRail align="bot">
          <ChatConnectionCard row={row} businessId={businessId} />
        </ChatRail>
      );
    }
    return (
      <ChatRail align="bot">
        <ChatApprovalCard row={row} desk={desk} busy={busy} onDecide={onDecide} />
      </ChatRail>
    );
  }
  return null;
}