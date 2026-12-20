import assert from "node:assert/strict";
import test from "node:test";

import {
  ORGO_IDLE_SUSPEND_MINUTES,
  isProtectedOrgoComputerName,
  orgoIdleSuspendDecision,
  suspendOrgoDeskIfIdle,
} from "./orgo-idle";

test("orgo idle policy waits before suspend", () => {
  const now = Date.now();
  const recent = orgoIdleSuspendDecision({
    computerId: "comp_1",
    lastActivityAt: now - 10 * 60_000,
    now,
  });
  const stale = orgoIdleSuspendDecision({
    computerId: "comp_1",
    lastActivityAt: now - ORGO_IDLE_SUSPEND_MINUTES * 60_000 - 1,
    now,
  });
  assert.equal(recent.action, "noop");
  assert.equal(stale.action, "suspend");
  if (stale.action === "suspend") assert.equal(stale.computerId, "comp_1");
});

test("Penlopi guard blocks suspend", async () => {
  const decision = orgoIdleSuspendDecision({
    computerId: "comp_penlopi",
    lastActivityAt: 0,
  });
  assert.equal(decision.action, "suspend");
  assert.equal(isProtectedOrgoComputerName("Penlopi"), true);
  const out = await suspendOrgoDeskIfIdle(decision, { computerName: "Penlopi" });
  assert.equal(out.ok, false);
  assert.equal(out.skipped, "protected_computer");
});

test("suspend calls Orgo stop when wired", async () => {
  process.env.ORGO_API_KEY = "orgo-test";
  let stopped = false;
  const decision = orgoIdleSuspendDecision({
    computerId: "comp_live",
    lastActivityAt: 0,
  });
  const out = await suspendOrgoDeskIfIdle(decision, {
    computerName: "desk",
    client: {
      getComputer: async () => ({ id: "comp_live", name: "desk", status: "running" }),
      stop: async (id: string) => {
        stopped = true;
        assert.equal(id, "comp_live");
        return { id, status: "stopped" };
      },
    },
  });
  assert.equal(out.ok, true);
  assert.equal(stopped, true);
  delete process.env.ORGO_API_KEY;
});