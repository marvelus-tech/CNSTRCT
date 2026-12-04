"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";
import { ChatPanel } from "@/components/workspace/chat-panel";
import { WorkspaceEmpty } from "@/components/workspace/workspace-empty";
import { WorkspaceBusinessIdentity } from "@/components/workspace/workspace-business-identity";
import { WorkspaceTopicHint } from "@/components/workspace/workspace-topic-hint";
import {
  WorkspaceIconRail,
  WORKSPACE_CHAT_PANEL_ID,
  WORKSPACE_CHAT_TAB_ID,
  type WorkspaceView,
} from "@/components/workspace/workspace-icon-rail";
import { WorkspaceOpsTabPanel, type WorkspaceOpsTab, OPS_TAB_ORDER } from "@/components/workspace/workspace-tabs";
import { ConnectionsPanel } from "@/components/workspace/panels/connections-panel";
import { ComputersPanel } from "@/components/workspace/panels/computers-panel";
import { PinsPanel } from "@/components/workspace/panels/pins-panel";
import { WorkspaceOrgoGateBanner } from "@/components/workspace/workspace-orgo-gate-banner";
import { RoutinesPanel } from "@/components/workspace/panels/routines-panel";
import { AuditPanel } from "@/components/workspace/panels/audit-panel";
import { LeadsPanel } from "@/components/workspace/panels/leads-panel";
import { TasksPanel } from "@/components/workspace/panels/tasks-panel";
import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import type { DeskPayload } from "@/lib/desk";

function isOpsView(view: WorkspaceView): view is WorkspaceOpsTab {
  return view !== "chat";
}

export function WorkspaceShell({ businessId }: { businessId: string }) {
  const [desk, setDesk] = useState<DeskPayload | null>(null);
  const [billing, setBilling] = useState<WorkspaceBillingStatus | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<WorkspaceView>("chat");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async () => {
    const [deskRes, billingRes] = await Promise.all([
      fetch(`/api/desk?businessId=${encodeURIComponent(businessId)}`),
      fetch("/api/billing/status"),
    ]);
    if (!deskRes.ok) {
      setError("Could not load your workspace.");
      return;
    }
    const json = (await deskRes.json()) as DeskPayload;
    setDesk(json);
    if (billingRes.ok) {
      setBilling((await billingRes.json()) as WorkspaceBillingStatus);
    }
  }, [businessId]);

  useEffect(() => {
    void fetch(`/api/businesses/${encodeURIComponent(businessId)}/desk/wake`, { method: "POST" });
    void reload();
    const timer = setInterval(() => void reload(), 4000);
    return () => clearInterval(timer);
  }, [businessId, reload]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash === "#connections") setView("connections");
  }, []);

  const agent = desk?.agents.find((item) => item.role === "orchestrator") ?? desk?.agents[0];
  const scout = desk?.agents.find((item) => item.role === "scout");
  const matcher = desk?.agents.find((item) => item.role === "matcher");

  async function send() {
    if (!agent || !text.trim()) return;
    setBusy(true);
    await fetch(`/api/agents/${agent.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    setText("");
    setBusy(false);
    await reload();
  }

  async function decide(
    agentId: string,
    approvalId: string,
    decision: "allow" | "deny" | "edit",
    draft?: Record<string, string>,
  ) {
    setBusy(true);
    await fetch(`/api/agents/${agentId}/approvals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalId, decision, draft }),
    });
    setBusy(false);
    await reload();
  }

  async function runRoutine(agentId: string, routineId: string) {
    setBusy(true);
    await fetch(`/api/agents/${agentId}/routines`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ routineId }),
    });
    setBusy(false);
    await reload();
  }

  if (!desk) {
    return (
      <div className="workspace-shell flex min-h-dvh flex-col bg-background">
        <div className="grid min-h-0 flex-1 place-items-center text-muted">
          {error || "Loading your workspace."}
        </div>
        <SiteFooter className="shrink-0" />
      </div>
    );
  }

  if (!desk.profile) {
    return (
      <div className="workspace-shell flex min-h-dvh flex-col bg-background">
        <WorkspaceEmpty
          title="No answers yet"
          body="The triage is how BizOS learns what fits you."
          href="/triage"
          label="Start the questions"
        />
        <SiteFooter className="shrink-0" />
      </div>
    );
  }

  if (!desk.business || !agent) {
    return (
      <div className="workspace-shell flex min-h-dvh flex-col bg-background">
        <WorkspaceEmpty
          title="No business yet"
          body="Finish triage, then pick one of the live paths that fit your space and budget."
          href="/opportunities"
          label="See matched paths"
        />
        <SiteFooter className="shrink-0" />
      </div>
    );
  }

  const sitePath = `/b/${desk.business.slug}`;
  const opsActive = isOpsView(view) ? view : "connections";
  const showOrgoGate = desk.provisioning != null && !desk.provisioning.orgoToolsReady;
  const scrollMode = view === "chat" ? "chat" : "page";

  return (
    <div
      className="workspace-shell flex flex-col bg-background pb-[env(safe-area-inset-bottom,0px)]"
      data-workspace-scroll-mode={scrollMode}
    >
      <header className="z-10 shrink-0 bg-background/95 px-4 py-3 backdrop-blur md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <Wordmark href="/command-center" />
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                <li className="shrink-0">
                  <Link href="/command-center" className="text-muted underline-offset-2 hover:text-foreground hover:underline">
                    Command Center
                  </Link>
                </li>
              </ol>
            </nav>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 text-right">
            <Button variant="ghost" size="sm" className="shrink-0 normal-case tracking-normal" asChild>
              <Link
                href={sitePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5"
              >
                <Globe className="size-3.5 shrink-0" aria-hidden />
                Site
                <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
                <span className="sr-only"> (opens in new tab)</span>
              </Link>
            </Button>
          </div>
        </div>
        <WorkspaceTopicHint
          orchestratorName={agent.name}
          templateId={desk?.business?.templateId}
          scoutName={scout?.name}
          matcherName={matcher?.name}
        />
        <WorkspaceBusinessIdentity businessName={desk.business.name} />
        {showOrgoGate ? <div className="mt-3"><WorkspaceOrgoGateBanner /></div> : null}
      </header>

      <div className="workspace-stage min-h-0 flex-1" data-testid="workspace-stage">
        <div className="workspace-stage__bezel">
          <WorkspaceIconRail view={view} onChange={setView} desk={desk} />
          <div className="workspace-stage__surface">
            <main className="workspace-icon-frame__body flex min-h-0 flex-1 flex-col">
              {view === "chat" ? (
                <div
                  role="tabpanel"
                  id={WORKSPACE_CHAT_PANEL_ID}
                  aria-labelledby={WORKSPACE_CHAT_TAB_ID}
                  className="flex min-h-0 flex-1 flex-col outline-none"
                  tabIndex={0}
                >
                  <ChatPanel
                    desk={desk}
                    agent={agent}
                    billing={billing}
                    text={text}
                    busy={busy}
                    onTextChange={setText}
                    onSend={() => void send()}
                    onDecide={(agentId, approvalId, decision, draft) => void decide(agentId, approvalId, decision, draft)}
                  />
                </div>
              ) : (
                <div className="workspace-icon-frame__ops" data-testid="workspace-ops-panel">
                  {OPS_TAB_ORDER.map((tab) => (
                    <WorkspaceOpsTabPanel key={tab} tab={tab} activeTab={opsActive}>
                      {tab === "connections" ? (
                        <ConnectionsPanel
                          desk={desk}
                          businessId={businessId}
                          busy={busy}
                          onError={setError}
                          onBusy={setBusy}
                        />
                      ) : null}
                      {tab === "pins" ? (
                        <PinsPanel
                          desk={desk}
                          businessId={businessId}
                          busy={busy}
                          onReload={() => void reload()}
                          onError={setError}
                          onBusy={setBusy}
                        />
                      ) : null}
                      {tab === "computers" ? <ComputersPanel desk={desk} /> : null}
                      {tab === "routines" ? (
                        <RoutinesPanel
                          desk={desk}
                          businessId={businessId}
                          busy={busy}
                          onQueue={(agentId, routineId) => void runRoutine(agentId, routineId)}
                          onRoutinesPausedChange={() => void reload()}
                        />
                      ) : null}
                      {tab === "tasks" ? <TasksPanel desk={desk} /> : null}
                      {tab === "audit" ? (
                        <AuditPanel desk={desk} businessId={businessId} onError={setError} />
                      ) : null}
                      {tab === "leads" ? <LeadsPanel desk={desk} /> : null}
                    </WorkspaceOpsTabPanel>
                  ))}
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      {error ? <p className="px-4 pb-4 text-sm text-danger md:px-8">{error}</p> : null}
      <SiteFooter className="shrink-0" />
    </div>
  );
}