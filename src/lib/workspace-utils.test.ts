import assert from "node:assert/strict";
import test from "node:test";
import {
  WORKSPACE_OPS_TAB_ORDER,
  WORKSPACE_CHAT_FAB_ID,
  WORKSPACE_CHAT_PANEL_ID,
} from "../components/workspace/workspace-icon-rail";
import {
  OPS_TAB_ORDER,
  workspaceOpsPanelId,
  workspaceOpsTabId,
} from "../components/workspace/workspace-tabs";
import {
  WORKSPACE_DASHBOARD_PANEL_ID,
  WORKSPACE_DASHBOARD_TAB_ID,
  WORKSPACE_NAV_ORDER,
  parseWorkspaceDeepLink,
  workspaceNavTabId,
} from "../components/workspace/workspace-nav";
import { countActionableConnections } from "../components/workspace/workspace-connections-catalog";
import {
  agentRoleLabel,
  buildTeamActivityItems,
  computeWorkspaceUsage,
  opsTabBadge,
  settingsAttentionBadge,
  specialistNames,
} from "../components/workspace/workspace-utils";
import type { DeskPayload } from "./desk";

test("workspace header ops order matches ops tabs", () => {
  assert.equal(OPS_TAB_ORDER.length, 3);
  assert.deepEqual(WORKSPACE_OPS_TAB_ORDER, OPS_TAB_ORDER);
  assert.deepEqual(OPS_TAB_ORDER, ["tasks", "pins", "audit"]);
  assert.deepEqual(WORKSPACE_NAV_ORDER, ["dashboard", "tasks", "pins", "audit", "settings"]);
  assert.equal(workspaceNavTabId("dashboard"), WORKSPACE_DASHBOARD_TAB_ID);
  assert.equal(WORKSPACE_DASHBOARD_PANEL_ID, "workspace-ops-dashboard-panel");
  assert.equal(WORKSPACE_CHAT_FAB_ID, "workspace-chat-fab");
  assert.equal(WORKSPACE_CHAT_PANEL_ID, "workspace-chat-panel");
});

test("parseWorkspaceDeepLink maps hash and panel query", () => {
  assert.deepEqual(parseWorkspaceDeepLink("#dashboard", "?stage=revenue"), {
    view: "dashboard",
    dashboardStage: "revenue",
    openChat: false,
    chatSection: null,
  });
  assert.deepEqual(parseWorkspaceDeepLink("#connections", ""), {
    view: "settings",
    dashboardStage: null,
    openChat: false,
    chatSection: null,
  });
  assert.deepEqual(parseWorkspaceDeepLink("", "?panel=computers"), {
    view: null,
    dashboardStage: null,
    openChat: true,
    chatSection: "computers",
  });
});

test("workspace ops tabs expose stable a11y ids", () => {
  for (const tab of OPS_TAB_ORDER) {
    assert.match(workspaceOpsTabId(tab), /^workspace-ops-/);
    assert.match(workspaceOpsPanelId(tab), /^workspace-ops-.*-panel$/);
  }
});

test("agentRoleLabel maps orchestrator to chief of staff", () => {
  const label = agentRoleLabel({
    role: "orchestrator",
    title: "",
    specialty: "",
  } as DeskPayload["agents"][number]);
  assert.equal(label, "Chief of staff");
});

test("computeWorkspaceUsage prefers account token credits when configured", () => {
  const desk = {
    agents: [{ tokensUsed: 50_000 }, { tokensUsed: 25_000 }],
    limits: { tokens: 100_000 },
  } as DeskPayload;
  const withBilling = computeWorkspaceUsage(desk, { configured: true, devBypassActive: false, tokenCredits: 400_000 });
  assert.equal(withBilling.tokenCap, 400_000);
  assert.equal(withBilling.tokensUsed, 75_000);
  assert.equal(withBilling.useAccountCredits, true);
  const fallback = computeWorkspaceUsage(desk, { configured: false, devBypassActive: true });
  assert.equal(fallback.tokenCap, 200_000);
});

test("opsTabBadge returns null when empty", () => {
  const desk = {
    business: { id: "b1" },
    connections: { composioConfigured: false, apps: [], agentCapabilities: [] },
    pins: [],
    computers: [],
    agents: [],
    tasks: [],
    audit: [],
    leads: [],
  } as unknown as DeskPayload;
  assert.equal(opsTabBadge("tasks", desk), null);
  assert.equal(opsTabBadge("audit", desk), null);
});

test("countActionableConnections ignores coming_soon and not_configured capabilities", () => {
  const desk = {
    connections: {
      composioConfigured: true,
      apps: [{ toolkit: "gmail", state: "not_configured" }],
      agentCapabilities: [
        { id: "agent_mail", state: "not_configured", summary: "" },
        { id: "agent_phone", state: "coming_soon", summary: "" },
      ],
    },
  } as unknown as DeskPayload;
  assert.equal(countActionableConnections(desk), 0);
});

test("countActionableConnections counts Gmail not_connected when Composio is ready", () => {
  const desk = {
    connections: {
      composioConfigured: true,
      apps: [{ toolkit: "gmail", state: "not_connected" }],
      agentCapabilities: [{ id: "agent_pay", state: "not_configured", summary: "" }],
    },
  } as unknown as DeskPayload;
  assert.equal(countActionableConnections(desk), 1);
});

test("settingsAttentionBadge counts actionable connections", () => {
  const desk = {
    connections: {
      composioConfigured: true,
      apps: [{ toolkit: "gmail", state: "not_connected" }],
      agentCapabilities: [],
    },
  } as unknown as DeskPayload;
  assert.equal(settingsAttentionBadge(desk), 1);
});

test("buildTeamActivityItems skips orchestrator rows and user messages", () => {
  const desk = {
    agents: [
      {
        id: "o1",
        role: "orchestrator",
        name: "Bizzie",
        rows: [
          { id: "m1", kind: "message", createdAt: 1, body: { role: "assistant", text: "Hi" } },
        ],
      },
      {
        id: "s1",
        role: "scout",
        name: "Scout",
        rows: [
          { id: "m2", kind: "message", createdAt: 2, body: { role: "assistant", text: "Scouted" } },
          { id: "m3", kind: "message", createdAt: 3, body: { role: "user", text: "skip" } },
        ],
      },
    ],
    tasks: [{ id: "t1", toAgentId: "s1", updatedAt: 4, createdAt: 4, status: "running", instruction: "Find leads" }],
    audit: [],
  } as unknown as DeskPayload;
  const items = buildTeamActivityItems(desk);
  assert.equal(items.length, 2);
  assert.equal(items[0]?.body, "Scouted");
  assert.equal(items[1]?.body.includes("Find leads"), true);
});

test("specialistNames lists non-orchestrator agents", () => {
  const desk = {
    agents: [
      { role: "orchestrator", name: "Bizzie" },
      { role: "scout", name: "Riley" },
      { role: "matcher", name: "Mara" },
    ],
  } as DeskPayload;
  assert.equal(specialistNames(desk), "Riley, Mara");
});

test("countActionableConnections skips Gmail when Composio is not configured on host", () => {
  const desk = {
    connections: {
      composioConfigured: false,
      apps: [{ toolkit: "gmail", state: "not_connected" }],
      agentCapabilities: [],
    },
  } as unknown as DeskPayload;
  assert.equal(countActionableConnections(desk), 0);
});