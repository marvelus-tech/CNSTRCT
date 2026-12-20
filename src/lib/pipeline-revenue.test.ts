import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const dataDir = mkdtempSync(path.join(tmpdir(), "cnstrct-pipeline-"));
process.env.CNSTRCT_DATA_DIR = dataDir;

test("lead win records ledger once and summary rolls up", async () => {
  const { closeDb } = await import("./db");
  await closeDb();
  const { createUser, insertLead, updateLeadPipeline, getPipelineSummary, listRevenueLedger } = await import("./store");
  const { openDesk } = await import("./agent/provision");

  const user = await createUser({ email: "pipe@cnstrct.local", name: "Pipe" });
  const desk = await openDesk(user.id, {
    userId: user.id,
    interests: "",
    skills: "",
    hasIdea: false,
    ideaText: "",
    space: "none",
    capital: "none",
    trades: "maybe",
    location: "Austin, TX",
    constraints: "",
  });
  const lead = await insertLead({
    businessId: desk.business.id,
    name: "Test Homeowner",
    phone: "555-0100",
    address: "1 Oak St",
    service: "Fence repair",
    source: "test",
    stage: "open",
    dealValueCents: 25_000,
    currency: "USD",
    stageUpdatedAt: Date.now(),
    wonAt: null,
  });

  const first = await updateLeadPipeline({ businessId: desk.business.id, leadId: lead.id, stage: "won" });
  assert.equal(first.ok, true);
  if (!first.ok) return;
  assert.equal(first.ledgerRecorded, true);

  const ledger = await listRevenueLedger(desk.business.id);
  assert.equal(ledger.length, 1);
  assert.equal(ledger[0]?.amountCents, 25_000);
  assert.equal(ledger[0]?.source, "pipeline_won");
  assert.equal(ledger[0]?.refId, lead.id);

  const second = await updateLeadPipeline({
    businessId: desk.business.id,
    leadId: lead.id,
    stage: "won",
    dealValueCents: 30_000,
  });
  assert.equal(second.ok, true);
  if (!second.ok) return;
  assert.equal(second.ledgerRecorded, false);

  assert.equal((await listRevenueLedger(desk.business.id)).length, 1);

  const summary = await getPipelineSummary(desk.business.id);
  assert.equal(summary.revenueBookedCents, 25_000);
  assert.equal(summary.openPipelineCents, 0);

  await closeDb();
});

test("update_lead_pipeline tool handler and policy", async () => {
  const { closeDb } = await import("./db");
  await closeDb();
  const { createUser, insertLead } = await import("./store");
  const { openDesk } = await import("./agent/provision");
  const { runTool } = await import("./agent/tools");
  const { policyFor } = await import("./agent/policy");

  const user = await createUser({ email: "tool-pipe@cnstrct.local", name: "Tool" });
  const desk = await openDesk(user.id, {
    userId: user.id,
    interests: "",
    skills: "",
    hasIdea: false,
    ideaText: "",
    space: "none",
    capital: "none",
    trades: "maybe",
    location: "Austin, TX",
    constraints: "",
  });
  const matcher = desk.agents.find((agent) => agent.role === "matcher")!;
  assert.ok(matcher.tools.includes("update_lead_pipeline"));

  const lead = await insertLead({
    businessId: desk.business.id,
    name: "Morgan Lee",
    phone: "555-0200",
    address: "2 Pine St",
    service: "Gutter clean",
    source: "test",
  });

  assert.equal(
    (await policyFor(user.id, "update_lead_pipeline", { businessId: desk.business.id, agentId: matcher.id })).decision,
    "allow",
  );

  const scout = desk.agents.find((agent) => agent.role === "scout")!;
  const blocked = await runTool(
    "update_lead_pipeline",
    { lead_id: lead.id, stage: "qualified" },
    { agent: scout, business: desk.business, city: desk.business.city },
  );
  assert.equal(blocked.status, "error");
  assert.match(blocked.output, /not on this agent's tool list/i);

  const outcome = await runTool(
    "update_lead_pipeline",
    { lead_name: "Morgan", stage: "qualified", deal_value_cents: 12_000 },
    { agent: matcher, business: desk.business, city: desk.business.city },
  );
  assert.equal(outcome.status, "done");
  assert.match(outcome.output, /qualified/);
  assert.match(outcome.output, /12000/);

  await closeDb();
});