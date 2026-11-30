import assert from "node:assert/strict";
import test from "node:test";
import { ORGO_IDLE_SUSPEND_MINUTES, orgoIdleSuspendDecision, suspendOrgoDeskIfIdle } from "./orgo-idle";

test("orgo idle policy waits before suspend", () => {
  const now = 1_000_000;
  const recent = orgoIdleSuspendDecision({
    computerId: "comp_1",
    lastActivityAt: now - 10 * 60_000,
    now,
  });
  assert.equal(recent.action, "noop");
  const stale = orgoIdleSuspendDecision({
    computerId: "comp_1",
    lastActivityAt: now - ORGO_IDLE_SUSPEND_MINUTES * 60_000 - 1,
    now,
  });
  assert.equal(stale.action, "suspend");
  if (stale.action === "suspend") assert.equal(stale.computerId, "comp_1");
});

test("suspend stub reports not wired", async () => {
  const decision = orgoIdleSuspendDecision({
    computerId: "comp_2",
    lastActivityAt: 0,
    now: ORGO_IDLE_SUSPEND_MINUTES * 60_000 + 1,
  });
  assert.equal(decision.action, "suspend");
  const out = await suspendOrgoDeskIfIdle(decision);
  assert.equal(out.skipped, "orgo_suspend_not_wired");
});