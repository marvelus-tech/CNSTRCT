import assert from "node:assert/strict";
import test from "node:test";
import {
  MOBILE_TAB_ORDER,
  OPS_TAB_ORDER,
  workspaceOpsPanelId,
  workspaceOpsTabId,
} from "../components/workspace/workspace-tabs";
import { countActionableConnections } from "../components/workspace/workspace-connections-catalog";
import { agentRoleLabel, computeWorkspaceUsage, opsTabBadge } from "../components/workspace/workspace-utils";
import type { DeskPayload } from "./desk";

test("mobile workspace tabs omit Team (crew capsule only)", () => {
  assert.deepEqual(MOBILE_TAB_ORDER, ["chat", "business"]);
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
    connections: { composioConfigured: false, apps: [], agentCapabilities: [] },
    computers: [],
    agents: [],
    audit: [],
    leads: [],
  } as unknown as DeskPayload;
  assert.equal(opsTabBadge("leads", desk), null);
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
  assert.equal(opsTabBadge("connections", desk), 1);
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
  assert.equal(opsTabBadge("connections", desk), null);
});