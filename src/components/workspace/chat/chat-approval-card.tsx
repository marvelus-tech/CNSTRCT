"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { approvalChoice } from "@/lib/agent/approval-choice";
import { flipSpendFromArgs } from "@/lib/flip-pack";
import { FlipSpendApprovalBody } from "@/components/workspace/flip-spend-approval";
import { ownerGmailRow } from "@/components/workspace/workspace-connections-catalog";
import type { DeskPayload } from "@/lib/desk";
import { cn } from "@/lib/utils";
import { ChatActionButton } from "@/components/workspace/chat/chat-action-button";

const FLIP_ARG_KEYS = ["itemLabel", "askUsd", "resaleUsd", "pickupUsd", "distanceKm", "purpose"];

export function ChatApprovalCard({
  row,
  desk,
  busy,
  onDecide,
}: {
  row: DeskPayload["agents"][number]["rows"][number];
  desk: DeskPayload;
  busy: boolean;
  onDecide: (id: string, decision: "allow" | "deny" | "edit", draft?: Record<string, string>) => void;
}) {
  const args = (row.body.args ?? {}) as Record<string, unknown>;
  const pending = row.body.status === "pending";
  const tool = String(row.body.tool ?? "");
  const editable = tool === "send_outreach" || tool === "send_match" || tool === "shell";
  const original = String(args.body ?? args.command ?? "");
  const [draft, setDraft] = useState(original);
  const draftKey = tool === "shell" ? "command" : "body";
  const choice = approvalChoice(original, draft);
  const sendTool = tool === "send_outreach" || tool === "send_match";
  const researchTool = tool === "web_research" || tool === "browse_page";
  const gmailConnected = ownerGmailRow(desk)?.state === "connected";
  const sendFooter = gmailConnected
    ? "Approve sends from your connected Gmail."
    : "Approve saves a draft; connect Gmail in Connections to send.";
  const flipSpend =
    tool === "spend" &&
    desk.business?.templateId === "marketplace-local-flip" &&
    desk.flipPack
      ? flipSpendFromArgs(args)
      : null;
  const matcherName = desk.agents.find((item) => item.role === "matcher")?.name ?? "your matcher";

  const detailEntries = Object.entries(args).filter(([key]) => {
    if (pending && editable && key === draftKey) return false;
    if (flipSpend && FLIP_ARG_KEYS.includes(key)) return false;
    return true;
  });

  const title = String(row.body.title ?? "Needs your OK");

  return (
    <article className="workspace-chat-hitl" data-testid="workspace-approval-card">
      <p className="font-medium">{title}</p>
      {flipSpend && desk.flipPack ? (
        <FlipSpendApprovalBody flip={flipSpend} flipPack={desk.flipPack} matcherName={matcherName} />
      ) : null}
      {sendTool ? <p className="mt-2 text-xs leading-5 text-muted">{sendFooter}</p> : null}
      {researchTool ? (
        <p className="mt-2 text-xs leading-5 text-muted">
          This reads a public page. It does not post to Marketplace and does not run a shell command.
        </p>
      ) : null}
      {detailEntries.length > 0 ? (
        <details className={cn("workspace-chat-hitl-details", flipSpend ? "mt-2" : "mt-3")}>
          <summary className="py-1">Technical details</summary>
          <dl className="mt-2 space-y-2 text-sm">
            {detailEntries.map(([key, value]) => (
              <div key={key}>
                <dt className="text-xs text-muted">{key}</dt>
                <dd className="whitespace-pre-wrap">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
      {pending && editable ? (
        <Textarea
          className="workspace-chat-hitl-textarea mt-3"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      ) : null}
      {pending && choice.dirty ? (
        <p className="mt-2 text-xs text-muted">This draft changed. Approve is off so the original is not run by mistake.</p>
      ) : null}
      {pending ? (
        <div className="workspace-chat-actions">
          <ChatActionButton
            variant="primary"
            data-testid="workspace-approval-allow"
            disabled={busy || (editable && !choice.approveEnabled)}
            onClick={() => onDecide(String(row.body.approvalId), "allow")}
          >
            Approve
          </ChatActionButton>
          {editable ? (
            <ChatActionButton
              variant="outline"
              data-testid="workspace-approval-edit"
              disabled={busy || !choice.editEnabled}
              onClick={() =>
                onDecide(String(row.body.approvalId), "edit", {
                  [draftKey]: draft,
                  ...(args.to ? { to: String(args.to) } : {}),
                  ...(args.subject ? { subject: String(args.subject) } : {}),
                })
              }
            >
              Approve edited draft
            </ChatActionButton>
          ) : null}
          <ChatActionButton
            variant="ghost-danger"
            data-testid="workspace-approval-deny"
            disabled={busy}
            onClick={() => onDecide(String(row.body.approvalId), "deny")}
          >
            Reject
          </ChatActionButton>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">Status: {String(row.body.status)}</p>
      )}
    </article>
  );
}