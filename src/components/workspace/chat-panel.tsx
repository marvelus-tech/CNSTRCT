"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { approvalChoice } from "@/lib/agent/approval-choice";
import type { DeskPayload } from "@/lib/desk";

export function ChatPanel({
  desk,
  agent,
  text,
  busy,
  onTextChange,
  onSend,
  onDecide,
}: {
  desk: DeskPayload;
  agent: DeskPayload["agents"][number];
  text: string;
  busy: boolean;
  onTextChange: (value: string) => void;
  onSend: () => void;
  onDecide: (
    agentId: string,
    approvalId: string,
    decision: "allow" | "deny" | "edit",
    draft?: Record<string, string>,
  ) => void;
}) {
  return (
    <section className="workspace-chat-panel flex min-h-[60vh] flex-col rounded-none border border-border bg-card">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {desk.agents.flatMap((item) =>
          item.rows
            .filter((row) => row.kind === "card" && row.body.status === "pending")
            .map((row) => (
              <RowView
                key={row.id}
                row={row}
                busy={busy}
                onDecide={(id, decision, draft) => onDecide(item.id, id, decision, draft)}
              />
            )),
        )}
        {agent.rows
          .filter((row) => !(row.kind === "card" && row.body.status === "pending"))
          .map((row) => (
            <RowView
              key={row.id}
              row={row}
              busy={busy}
              onDecide={(id, decision, draft) => onDecide(agent.id, id, decision, draft)}
            />
          ))}
      </div>
      <form
        className="border-t border-border p-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSend();
        }}
      >
        <div className="flex gap-2">
          <Textarea
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            placeholder={`Message ${agent.name}`}
            className="min-h-12 rounded-none"
          />
          <Button type="submit" className="rounded-none" disabled={busy}>
            Send
          </Button>
        </div>
      </form>
    </section>
  );
}

function ApprovalCard({
  row,
  busy,
  onDecide,
}: {
  row: DeskPayload["agents"][number]["rows"][number];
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
  return (
    <article className="rounded-none border border-accent/40 bg-accent-soft p-4">
      <p className="font-medium">{String(row.body.title ?? "Approval")}</p>
      <dl className="mt-3 space-y-2 text-sm">
        {Object.entries(args).map(([key, value]) =>
          pending && editable && key === draftKey ? null : (
            <div key={key}>
              <dt className="text-xs uppercase tracking-wide text-muted">{key}</dt>
              <dd className="whitespace-pre-wrap">{String(value)}</dd>
            </div>
          ),
        )}
      </dl>
      {pending && editable ? (
        <Textarea className="mt-3 min-h-24 rounded-none" value={draft} onChange={(event) => setDraft(event.target.value)} />
      ) : null}
      {pending && choice.dirty ? (
        <p className="mt-2 text-xs text-muted">This draft changed. Approve is off so the original is not run by mistake.</p>
      ) : null}
      {pending ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            className="rounded-none"
            disabled={busy || (editable && !choice.approveEnabled)}
            onClick={() => onDecide(String(row.body.approvalId), "allow")}
          >
            Approve
          </Button>
          {editable ? (
            <Button
              type="button"
              variant="outline"
              className="rounded-none"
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
            </Button>
          ) : null}
          <Button
            type="button"
            variant="danger"
            className="rounded-none"
            disabled={busy}
            onClick={() => onDecide(String(row.body.approvalId), "deny")}
          >
            Reject
          </Button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">Status: {String(row.body.status)}</p>
      )}
    </article>
  );
}

function RowView({
  row,
  busy,
  onDecide,
}: {
  row: DeskPayload["agents"][number]["rows"][number];
  busy: boolean;
  onDecide: (id: string, decision: "allow" | "deny" | "edit", draft?: Record<string, string>) => void;
}) {
  if (row.kind === "message") {
    const mine = row.body.role === "user";
    return (
      <p
        className={`max-w-[90%] rounded-none px-4 py-3 text-sm leading-6 ${mine ? "ml-auto bg-foreground text-white" : "border border-border bg-background"}`}
      >
        {String(row.body.text ?? "")}
      </p>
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
    return <p className="text-xs text-muted">{label}</p>;
  }
  if (row.kind === "card") {
    return <ApprovalCard row={row} busy={busy} onDecide={onDecide} />;
  }
  return null;
}