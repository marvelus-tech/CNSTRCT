"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { BusinessKpiStrip } from "@/components/workspace/business-kpi-strip";
import { BusinessWorkspaceHeader } from "@/components/workspace/business-workspace-header";
import { ChatPanel } from "@/components/workspace/chat-panel";
import { WorkspaceChatFabVisual } from "@/components/workspace/workspace-chat-fab-visual";
import { WorkspaceEmpty } from "@/components/workspace/workspace-empty";
import { WorkspaceTopicHint } from "@/components/workspace/workspace-topic-hint";
import { WORKSPACE_CHAT_FAB_ID, WORKSPACE_CHAT_PANEL_ID } from "@/components/workspace/workspace-icon-rail";
import {
  WorkspaceOpsTabPanel,
  WorkspaceSettingsPanel,
  OPS_TAB_ORDER,
} from "@/components/workspace/workspace-tabs";
import { SettingsPanel } from "@/components/workspace/panels/settings-panel";
import { PinsPanel } from "@/components/workspace/panels/pins-panel";
import { WorkspaceOrgoGateBanner } from "@/components/workspace/workspace-orgo-gate-banner";
import { AuditPanel } from "@/components/workspace/panels/audit-panel";
import { TasksPanel } from "@/components/workspace/panels/tasks-panel";
import { WorkspaceLeadsSheet } from "@/components/workspace/workspace-leads-sheet";
import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import type { DeskPayload } from "@/lib/desk";
import {
  parseWorkspaceDeepLink,
  type WorkspaceBotInfraTab,
  type WorkspaceView,
} from "@/components/workspace/workspace-nav";
import { cn } from "@/lib/utils";

function crewTrayExpanded(): boolean {
  if (typeof document === "undefined") return false;
  const trigger = document.querySelector('[data-testid="workspace-orchestrator-crew-trigger"]');
  return trigger?.getAttribute("aria-expanded") === "true";
}

function chatPanelProps(
  desk: DeskPayload,
  agent: DeskPayload["agents"][number],
  billing: WorkspaceBillingStatus | null,
  text: string,
  busy: boolean,
  businessId: string,
  showOrgoGate: boolean,
  botInfraOpen: boolean,
  botInfraTab: WorkspaceBotInfraTab,
  handlers: {
    onTextChange: (value: string) => void;
    onSend: () => void;
    onDecide: (
      agentId: string,
      approvalId: string,
      decision: "allow" | "deny" | "edit",
      draft?: Record<string, string>,
    ) => void;
    onBotInfraOpen: (tab?: WorkspaceBotInfraTab) => void;
    onBotInfraTabChange: (tab: WorkspaceBotInfraTab) => void;
    onBotInfraClose: () => void;
    onQueueRoutine: (agentId: string, routineId: string) => void;
    onRoutinesPausedChange: () => void;
    drawerCloseSlot?: ReactNode;
  },
) {
  return {
    desk,
    agent,
    billing,
    text,
    busy,
    businessId,
    showOrgoGate,
    botInfraOpen,
    botInfraTab,
    onTextChange: handlers.onTextChange,
    onSend: handlers.onSend,
    onDecide: handlers.onDecide,
    onBotInfraOpen: handlers.onBotInfraOpen,
    onBotInfraTabChange: handlers.onBotInfraTabChange,
    onBotInfraClose: handlers.onBotInfraClose,
    onQueueRoutine: handlers.onQueueRoutine,
    onRoutinesPausedChange: handlers.onRoutinesPausedChange,
    drawerCloseSlot: handlers.drawerCloseSlot,
  };
}

export function WorkspaceShell({ businessId }: { businessId: string }) {
  const [desk, setDesk] = useState<DeskPayload | null>(null);
  const [billing, setBilling] = useState<WorkspaceBillingStatus | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<WorkspaceView>("chat");
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [leadsOpen, setLeadsOpen] = useState(false);
  const [botInfraOpen, setBotInfraOpen] = useState(false);
  const [botInfraTab, setBotInfraTab] = useState<WorkspaceBotInfraTab>("computers");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const chatFabRef = useRef<HTMLButtonElement>(null);
  const chatCloseRef = useRef<HTMLButtonElement>(null);
  const deepLinkApplied = useRef(false);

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
    if (typeof window === "undefined" || deepLinkApplied.current) return;
    deepLinkApplied.current = true;
    const { view: linkedView, botInfraTab: linkedBotTab } = parseWorkspaceDeepLink(
      window.location.hash,
      window.location.search,
    );
    setView(linkedView);
    if (linkedBotTab) {
      setBotInfraTab(linkedBotTab);
      setBotInfraOpen(true);
    }
  }, []);

  const closeMobileChat = useCallback(() => {
    setMobileChatOpen(false);
    requestAnimationFrame(() => chatFabRef.current?.focus());
  }, []);

  const openMobileChat = useCallback(() => {
    setMobileChatOpen(true);
  }, []);

  useEffect(() => {
    if (!mobileChatOpen) return;
    requestAnimationFrame(() => chatCloseRef.current?.focus());
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (crewTrayExpanded()) return;
      if (botInfraOpen) return;
      event.preventDefault();
      closeMobileChat();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileChatOpen, closeMobileChat, botInfraOpen]);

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
  const showOrgoGate = desk.provisioning != null && !desk.provisioning.orgoToolsReady;
  const chatIsMain = view === "chat";
  const mobileDrawerChatOpen = mobileChatOpen && !chatIsMain;
  const scrollMode = chatIsMain ? "stage" : "page";

  const chatHandlers = {
    onTextChange: setText,
    onSend: () => void send(),
    onDecide: (agentId: string, approvalId: string, decision: "allow" | "deny" | "edit", draft?: Record<string, string>) =>
      void decide(agentId, approvalId, decision, draft),
    onBotInfraOpen: (tab?: WorkspaceBotInfraTab) => {
      setBotInfraTab(tab ?? "computers");
      setBotInfraOpen(true);
    },
    onBotInfraTabChange: setBotInfraTab,
    onBotInfraClose: () => setBotInfraOpen(false),
    onQueueRoutine: (agentId: string, routineId: string) => void runRoutine(agentId, routineId),
    onRoutinesPausedChange: () => void reload(),
  };

  return (
    <div
      className="workspace-shell flex min-h-dvh flex-col bg-background pb-[env(safe-area-inset-bottom,0px)]"
      data-workspace-scroll-mode={scrollMode}
    >
      <header className="z-10 shrink-0 space-y-3 bg-background/95 px-4 py-3 backdrop-blur md:px-8">
        <BusinessWorkspaceHeader
          businessName={desk.business.name}
          siteHref={sitePath}
          desk={desk}
          activeView={view}
          onViewChange={setView}
          onOpenLeads={() => setLeadsOpen(true)}
        />
        <WorkspaceTopicHint
          orchestratorName={agent.name}
          templateId={desk?.business?.templateId}
          scoutName={scout?.name}
          matcherName={matcher?.name}
        />
        <BusinessKpiStrip desk={desk} />
        {showOrgoGate && view !== "chat" ? <WorkspaceOrgoGateBanner /> : null}
      </header>

      <div className="workspace-stage min-h-0 flex-1" data-testid="workspace-stage">
        <div className="workspace-stage__bezel" data-workspace-ops-tab={view}>
          <div className="workspace-stage__surface">
            <main className="workspace-icon-frame__body flex min-h-0 flex-1 flex-col">
              {chatIsMain ? (
                <div className="workspace-chat-main-stage flex min-h-0 flex-1 flex-col md:min-h-[28rem]">
                  <ChatPanel
                    {...chatPanelProps(
                      desk,
                      agent,
                      billing,
                      text,
                      busy,
                      businessId,
                      showOrgoGate,
                      botInfraOpen,
                      botInfraTab,
                      chatHandlers,
                    )}
                  />
                </div>
              ) : null}

              <div
                className={cn(
                  "workspace-icon-frame__ops",
                  chatIsMain && "hidden",
                )}
                data-testid="workspace-ops-panel"
              >
                {OPS_TAB_ORDER.map((tab) => (
                  <WorkspaceOpsTabPanel key={tab} tab={tab} activeView={view}>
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
                    {tab === "tasks" ? <TasksPanel desk={desk} /> : null}
                    {tab === "audit" ? <AuditPanel desk={desk} /> : null}
                  </WorkspaceOpsTabPanel>
                ))}
                <WorkspaceSettingsPanel activeView={view}>
                  <SettingsPanel
                    desk={desk}
                    businessId={businessId}
                    busy={busy}
                    onError={setError}
                    onBusy={setBusy}
                  />
                </WorkspaceSettingsPanel>
              </div>
            </main>
          </div>
        </div>
      </div>

      {error ? <p className="px-4 pb-4 text-sm text-danger md:px-8">{error}</p> : null}

      <SiteFooter className="mt-auto shrink-0" />

      {!chatIsMain ? (
        <button
          ref={chatFabRef}
          type="button"
          id={WORKSPACE_CHAT_FAB_ID}
          className={cn("workspace-chat-fab md:hidden", mobileDrawerChatOpen && "workspace-chat-fab--drawer-open")}
          aria-label="Chat with Bizzie"
          title="Chat"
          aria-expanded={mobileDrawerChatOpen}
          aria-hidden={mobileDrawerChatOpen}
          aria-controls={WORKSPACE_CHAT_PANEL_ID}
          tabIndex={mobileDrawerChatOpen ? -1 : 0}
          onClick={openMobileChat}
        >
          <WorkspaceChatFabVisual />
        </button>
      ) : null}

      <aside
        id={WORKSPACE_CHAT_PANEL_ID}
        role="dialog"
        aria-label="Chat"
        aria-modal="true"
        aria-hidden={!mobileDrawerChatOpen}
        className={cn("workspace-chat-drawer md:hidden", mobileDrawerChatOpen && "workspace-chat-drawer--open")}
      >
        {mobileDrawerChatOpen ? (
          <div className="workspace-chat-drawer__inner flex min-h-0 flex-1 flex-col">
            <ChatPanel
              {...chatPanelProps(
                desk,
                agent,
                billing,
                text,
                busy,
                businessId,
                showOrgoGate,
                botInfraOpen,
                botInfraTab,
                {
                  ...chatHandlers,
                  drawerCloseSlot: (
                    <button
                      ref={chatCloseRef}
                      type="button"
                      className="workspace-chat-drawer__close"
                      aria-label="Close chat"
                      onClick={closeMobileChat}
                    >
                      <X className="size-4 shrink-0" aria-hidden />
                    </button>
                  ),
                },
              )}
            />
          </div>
        ) : null}
      </aside>

      <WorkspaceLeadsSheet
        open={leadsOpen}
        onClose={() => setLeadsOpen(false)}
        desk={desk}
        leadCount={desk.leads.length}
      />
    </div>
  );
}