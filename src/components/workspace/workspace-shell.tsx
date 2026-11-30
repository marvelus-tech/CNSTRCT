"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";
import { ChatPanel } from "@/components/workspace/chat-panel";
import { CrewPanel } from "@/components/workspace/crew-panel";
import { TeamActivityPanel } from "@/components/workspace/team-activity-panel";
import { WorkspaceEmpty } from "@/components/workspace/workspace-empty";
import { WorkspaceCrewStrip } from "@/components/workspace/workspace-crew-strip";
import { WorkspaceTopicHint } from "@/components/workspace/workspace-topic-hint";
import {
  WorkspaceLaneTabs,
  WorkspaceMobileTabs,
  WorkspaceOpsTablist,
  WorkspaceOpsTabPanel,
  type WorkspaceLaneTab,
  type WorkspaceMobileTab,
  type WorkspaceOpsTab,
  OPS_TAB_ORDER,
} from "@/components/workspace/workspace-tabs";
import { ConnectionsPanel } from "@/components/workspace/panels/connections-panel";
import { ComputersPanel } from "@/components/workspace/panels/computers-panel";
import { RoutinesPanel } from "@/components/workspace/panels/routines-panel";
import { AuditPanel } from "@/components/workspace/panels/audit-panel";
import { LeadsPanel } from "@/components/workspace/panels/leads-panel";
import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import type { DeskPayload } from "@/lib/desk";

export function WorkspaceShell({ businessId }: { businessId: string }) {
  const [desk, setDesk] = useState<DeskPayload | null>(null);
  const [billing, setBilling] = useState<WorkspaceBillingStatus | null>(null);
  const [error, setError] = useState("");
  const [mobileTab, setMobileTab] = useState<WorkspaceMobileTab>("bizzie");
  const [laneTab, setLaneTab] = useState<WorkspaceLaneTab>("bizzie");
  const [opsTab, setOpsTab] = useState<WorkspaceOpsTab>("connections");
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

  const agent = desk?.agents.find((item) => item.role === "orchestrator") ?? desk?.agents[0];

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
      <div className="workspace-shell flex min-h-[100dvh] flex-col bg-background lg:min-h-screen">
        <div className="grid flex-1 place-items-center text-muted">
          {error || "Loading your workspace."}
        </div>
        <SiteFooter />
      </div>
    );
  }

  if (!desk.profile) {
    return (
      <div className="workspace-shell flex min-h-[100dvh] flex-col bg-background lg:min-h-screen">
        <WorkspaceEmpty
          title="No answers yet"
          body="The triage is how BizOS learns what fits you."
          href="/triage"
          label="Start the questions"
        />
        <SiteFooter />
      </div>
    );
  }

  if (!desk.business || !agent) {
    return (
      <div className="workspace-shell flex min-h-[100dvh] flex-col bg-background lg:min-h-screen">
        <WorkspaceEmpty
          title="No business yet"
          body="Pick the live home-services path to generate a site and wake the agents."
          href="/opportunities"
          label="See the three paths"
        />
        <SiteFooter />
      </div>
    );
  }

  const sitePath = `/b/${desk.business.slug}`;
  const showPrimaryMobile = mobileTab === "bizzie" || mobileTab === "team";

  function onMobileTabChange(tab: WorkspaceMobileTab) {
    setMobileTab(tab);
    if (tab === "bizzie") setLaneTab("bizzie");
    if (tab === "team") setLaneTab("team");
  }

  return (
    <div className="workspace-shell flex min-h-[100dvh] flex-col bg-background pb-[env(safe-area-inset-bottom,0px)] lg:min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 px-4 py-3 backdrop-blur md:px-8">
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
                <li className="shrink-0 text-muted/60" aria-hidden>
                  /
                </li>
                <li className="min-w-0 truncate font-medium text-foreground" aria-current="page">
                  {desk.business.name}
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
        <WorkspaceTopicHint orchestratorName={agent.name} />
        <div
          className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted"
          role="status"
          aria-label="Active model provider"
        >
          <Badge className="rounded-none">
            {desk.modelMode === "mock" ? "Mock model" : desk.modelMode === "xai" ? "Grok" : "OpenAI"}
          </Badge>
        </div>
      </header>

      <div className="px-4 pt-3 md:px-8">
        <WorkspaceMobileTabs activeTab={mobileTab} onChange={onMobileTabChange} />
      </div>

      <main className="flex-1 grid gap-4 px-4 py-4 md:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] md:px-8">
        <div className={showPrimaryMobile ? "block min-w-0" : "hidden md:block md:min-w-0"}>
          <WorkspaceLaneTabs
            activeTab={laneTab}
            onChange={(tab) => {
              setLaneTab(tab);
              if (tab === "team") setMobileTab("team");
              if (tab === "bizzie") setMobileTab("bizzie");
            }}
          />
          {showPrimaryMobile ? <WorkspaceCrewStrip desk={desk} billing={billing} /> : null}
          <div className="md:hidden">
            {mobileTab === "bizzie" ? (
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
            ) : null}
            {mobileTab === "team" ? <TeamActivityPanel desk={desk} /> : null}
          </div>
          <div className="hidden md:block">
            {laneTab === "bizzie" ? (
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
            ) : (
              <TeamActivityPanel desk={desk} />
            )}
          </div>
        </div>

        <aside className={`space-y-4 ${mobileTab === "desk" ? "block" : "hidden md:block"}`}>
          <CrewPanel desk={desk} billing={billing} orchestratorId={agent.id} />
          <section className="rounded-none border border-border bg-card p-4">
            <WorkspaceOpsTablist activeTab={opsTab} onChange={setOpsTab} desk={desk} />
            <div className="mt-4">
              {OPS_TAB_ORDER.map((tab) => (
                <WorkspaceOpsTabPanel key={tab} tab={tab} activeTab={opsTab}>
                  {tab === "connections" ? (
                    <ConnectionsPanel
                      desk={desk}
                      businessId={businessId}
                      busy={busy}
                      onError={setError}
                      onBusy={setBusy}
                    />
                  ) : null}
                  {tab === "computers" ? <ComputersPanel desk={desk} /> : null}
                  {tab === "routines" ? (
                    <RoutinesPanel desk={desk} busy={busy} onQueue={(agentId, routineId) => void runRoutine(agentId, routineId)} />
                  ) : null}
                  {tab === "audit" ? (
                    <AuditPanel desk={desk} businessId={businessId} onError={setError} />
                  ) : null}
                  {tab === "leads" ? <LeadsPanel desk={desk} /> : null}
                </WorkspaceOpsTabPanel>
              ))}
            </div>
          </section>
        </aside>
      </main>

      {error ? <p className="px-4 pb-4 text-sm text-danger md:px-8">{error}</p> : null}
      <SiteFooter className="shrink-0" />
    </div>
  );
}