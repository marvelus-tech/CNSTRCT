import assert from "node:assert/strict";
import test from "node:test";
import {
  OPS_TAB_ORDER,
  workspaceOpsPanelId,
  workspaceOpsTabId,
} from "../components/workspace/workspace-tabs";
import { agentRoleLabel, computeWorkspaceUsage, opsTabBadge } from "../components/workspace/workspace-utils";
import type { DeskPayload } from "./desk";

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
    connections: { apps: [] },
    computers: [],
    agents: [],
    audit: [],
    leads: [],
  } as unknown as DeskPayload;
  assert.equal(opsTabBadge("leads", desk), null);
});