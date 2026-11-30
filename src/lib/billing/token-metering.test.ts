import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.BILLING_TEST_MODE = "true";
process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "bizos-metering-"));
delete process.env.XAI_API_KEY;
delete process.env.OPENAI_API_KEY;

const profileBody = {
  interests: "woodworking",
  skills: "talking",
  hasIdea: true,
  ideaText: "cookie stand",
  space: "corner" as const,
  capital: "none" as const,
  trades: "maybe" as const,
  location: "Austin, TX",
  constraints: "weeknights",
};

test("token meter sums agents and enforces starter plan cap in the loop", async () => {
  const { createUser, saveProfile, addUsage, getAgent, listRows } = await import("../store");
  const { grantTestEntitlement } = await import("./entitlements");
  const { openDesk } = await import("../agent/provision");
  const { enqueue } = await import("../agent/loop");
  const { PLANS } = await import("./plans");
  const { tokenMeterForUser } = await import("./token-usage");

  const user = await createUser({ email: "meter@bizos.local", name: "Meter" });
  await saveProfile({ userId: user.id, ...profileBody });
  await grantTestEntitlement(user.id, "starter");
  const desk = await openDesk(user.id, { userId: user.id, ...profileBody }, "home-services");
  const orchestrator = desk.agents.find((a) => a.role === "orchestrator")!;

  const budget = PLANS.starter.tokenCredits;
  for (const agent of desk.agents) {
    await addUsage(agent.id, Math.ceil(budget / desk.agents.length), 0);
  }

  const meter = await tokenMeterForUser(user.id);
  assert.equal(meter.budget, budget);
  assert.ok(meter.used >= budget);
  assert.equal(meter.atCap, true);
  assert.equal(meter.remaining, 0);

  process.env.XAI_API_KEY = "sk_test_should_not_call";
  await enqueue(orchestrator.id, { type: "user", text: "hello after cap" });
  const rows = await listRows(orchestrator.id);
  const notice = rows.find((row) => row.kind === "notice" && String(row.body.text).includes("Monthly agent-work credits"));
  assert.ok(notice, "expected cap notice row");
  const agent = await getAgent(orchestrator.id);
  assert.ok(agent);
});

test("explore user without entitlement does not get live model pool", async () => {
  const { createUser } = await import("../store");
  const { tokenMeterForUser } = await import("./token-usage");
  const user = await createUser({ email: "explore@bizos.local", name: "Explore" });
  const meter = await tokenMeterForUser(user.id);
  assert.equal(meter.liveAllowed, false);
  assert.equal(meter.budget, null);
  assert.equal(meter.atCap, false);
});