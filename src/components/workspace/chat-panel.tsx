"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, Clock, Mic, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { approvalChoice } from "@/lib/agent/approval-choice";
import { flipSpendFromArgs } from "@/lib/flip-pack";
import { FlipSpendApprovalBody } from "@/components/workspace/flip-spend-approval";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceBotHex } from "@/components/workspace/workspace-bot-hex";
import { WorkspaceAgentTabs } from "@/components/workspace/workspace-agent-tabs";
import { WorkspaceCrewRoster } from "@/components/workspace/workspace-crew-roster";
import { ownerGmailRow } from "@/components/workspace/workspace-connections-catalog";
import { cn } from "@/lib/utils";
import {
  computeWorkspaceUsage,
  specialistNames,
  type WorkspaceBillingStatus,
} from "@/components/workspace/workspace-utils";

export function ChatPanel({
  desk,
  agent,
  billing,
  text,
  busy,
  onTextChange,
  onSend,
  onDecide,
}: {
  desk: DeskPayload;
  agent: DeskPayload["agents"][number];
  billing: WorkspaceBillingStatus | null;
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
  const usage = computeWorkspaceUsage(desk, billing);
  const businessId = desk.business?.id ?? "";
  const canSend = !busy && text.trim().length > 0;
  const routedTo = specialistNames(desk);
  const [crewOpen, setCrewOpen] = useState(false);
  const crewRootRef = useRef<HTMLDivElement>(null);
  const crewToggleId = useId();
  const crewTrayId = `${crewToggleId}-tray`;

  const closeCrew = useCallback(() => {
    setCrewOpen(false);
    crewRootRef.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(crewToggleId)}`)?.focus();
  }, [crewToggleId]);

  useEffect(() => {
    if (!crewOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeCrew();
    }
    function onPointerDown(event: PointerEvent) {
      const root = crewRootRef.current;
      if (root && !root.contains(event.target as Node)) closeCrew();
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [crewOpen, closeCrew]);

  return (
    <section className="workspace-chat-stage workspace-chat-panel relative flex min-h-0 flex-1 flex-col bg-transparent">
      <header className="workspace-chat-header shrink-0 border-b border-border px-4 pb-3 pt-4 md:pt-5">
        <div ref={crewRootRef} className="workspace-chat-capsule">
          <WorkspaceAgentTabs
            desk={desk}
            orchestratorId={agent.id}
            modelMode={desk.modelMode}
            crewToggleId={crewToggleId}
            crewOpen={crewOpen}
            onCrewToggle={() => setCrewOpen((value) => !value)}
          />
          <div
            id={crewTrayId}
            role="region"
            aria-label="Crew roster"
            aria-hidden={!crewOpen}
            className={cn(
              "workspace-chat-capsule-tray mt-2 border border-border bg-card shadow-sm",
              crewOpen && "workspace-chat-capsule-tray--open",
            )}
          >
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">Crew</p>
            <WorkspaceCrewRoster desk={desk} billing={billing} orchestratorId={agent.id} />
          </div>
        </div>
        <div className="mt-3 flex items-start gap-3">
          <WorkspaceBotHex role={agent.role} />
          <div className="min-w-0">
            <p className="font-medium">{agent.name}</p>
            <p className="text-xs text-muted">Chief of staff · you command; specialists execute</p>
            {routedTo ? (
              <p className="mt-1 text-[0.6875rem] text-muted">Routes work to {routedTo}</p>
            ) : null}
          </div>
        </div>
      </header>
      <div className="workspace-chat-transcript min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-4">
        {desk.agents.flatMap((item) =>
          item.rows
            .filter((row) => row.kind === "card" && row.body.status === "pending")
            .map((row) => (
              <RowView
                key={row.id}
                row={row}
                desk={desk}
                businessId={businessId}
                agentName={item.name}
                agentRole={item.role}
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
              desk={desk}
              businessId={businessId}
              agentName={agent.name}
              agentRole={agent.role}
              busy={busy}
              onDecide={(id, decision, draft) => onDecide(agent.id, id, decision, draft)}
            />
          ))}
      </div>
      <div className="workspace-chat-composer shrink-0 px-4 pb-4 pt-8">
        {usage.tokenCapReached ? (
          <div
            className="workspace-chat-credits-banner mb-3 flex flex-wrap items-center justify-center gap-2 border border-border bg-card px-3 py-2 text-xs text-muted"
            role="status"
          >
            <Clock className="size-3.5 shrink-0" aria-hidden />
            <span>Agent-work credits cap reached.</span>
            <Link href="/checkout" className="font-medium text-foreground underline-offset-2 hover:underline">
              Upgrade
            </Link>
          </div>
        ) : null}
        <form
          className="workspace-chat-composer__pill flex items-end gap-1 border border-border bg-card p-1.5 shadow-sm"
          onSubmit={(event) => {
            event.preventDefault();
            if (canSend) onSend();
          }}
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="shrink-0 rounded-full px-2"
            disabled
            aria-hidden
            tabIndex={-1}
          >
            <Plus className="size-4" />
            <span className="sr-only">Attach file (soon)</span>
          </Button>
          <Textarea
            value={text}
            onChange={(event) => onTextChange(event.target.value)}
            placeholder={`Command ${agent.name}…`}
            rows={1}
            className="max-h-32 min-h-9 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm shadow-none focus-visible:ring-0"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (canSend) onSend();
              }
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="shrink-0 rounded-full px-2 text-muted"
            disabled
            aria-label="Voice input (coming soon)"
          >
            <Mic className="size-4" />
          </Button>
          <button
            type="submit"
            className="workspace-chat-composer__send shrink-0"
            disabled={!canSend}
            aria-label="Send message"
          >
            <ArrowUp className="size-4" aria-hidden />
          </button>
        </form>
        <p className="mt-2 text-center text-[0.6875rem] text-muted">
          Messages go to {agent.name} only. They delegate to your specialists and the shared business computer.
        </p>
      </div>
    </section>
  );
}

function ConnectionNeededCard({
  row,
  businessId,
}: {
  row: DeskPayload["agents"][number]["rows"][number];
  businessId: string;
}) {
  const href = String(row.body.href ?? `/workspace/${businessId}#connections`);
  return (
    <article className="rounded-none border border-border bg-card p-4">
      <p className="font-medium">{String(row.body.title ?? "Connection needed")}</p>
      <p className="mt-2 text-sm leading-6 text-muted">{String(row.body.detail ?? "")}</p>
      <Link
        href={href}
        className="mt-4 inline-flex text-sm font-medium text-accent underline-offset-4 hover:underline"
      >
        Open Connections
      </Link>
    </article>
  );
}

function ApprovalCard({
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
  const matcherName =
    desk.agents.find((item) => item.role === "matcher")?.name ?? "your matcher";
  return (
    <article className="rounded-none border border-accent/40 bg-accent-soft p-4">
      <p className="font-medium">{String(row.body.title ?? "Approval")}</p>
      {flipSpend && desk.flipPack ? (
        <FlipSpendApprovalBody flip={flipSpend} flipPack={desk.flipPack} matcherName={matcherName} />
      ) : null}
      {sendTool ? <p className="mt-2 text-xs leading-5 text-muted">{sendFooter}</p> : null}
      {researchTool ? (
        <p className="mt-2 text-xs leading-5 text-muted">
          This reads a public page. It does not post to Marketplace and does not run a shell command.
        </p>
      ) : null}
      <dl className={cn("space-y-2 text-sm", flipSpend ? "mt-2" : "mt-3")}>
        {Object.entries(args).map(([key, value]) =>
          pending && editable && key === draftKey ? null : flipSpend &&
            ["itemLabel", "askUsd", "resaleUsd", "pickupUsd", "distanceKm", "purpose"].includes(key) ? null : (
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
    if (mine) {
      return (
        <p className="workspace-chat-bubble workspace-chat-bubble--user ml-auto max-w-[85%] px-4 py-2.5 text-sm leading-6">
          {String(row.body.text ?? "")}
        </p>
      );
    }
    return (
      <div className="workspace-chat-bubble workspace-chat-bubble--assistant max-w-[90%]">
        <div className="mb-1 flex items-center gap-2">
          <WorkspaceBotHex role={agentRole} mini />
          <span className="text-xs font-medium text-muted">{agentName}</span>
        </div>
        <p className="workspace-chat-bubble--bizzie border border-border bg-background px-4 py-3 text-sm leading-6">
          {String(row.body.text ?? "")}
        </p>
      </div>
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
    return <p className="hud-readout text-center text-xs text-muted">{label}</p>;
  }
  if (row.kind === "card") {
    if (row.body.card === "connection_needed") {
      return <ConnectionNeededCard row={row} businessId={businessId} />;
    }
    return <ApprovalCard row={row} desk={desk} busy={busy} onDecide={onDecide} />;
  }
  return null;
}