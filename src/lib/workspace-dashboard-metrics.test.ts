import assert from "node:assert/strict";
import test from "node:test";
import type { DeskPayload } from "./desk";
import type { Lead, RevenueLedgerEntry } from "./types";
import {
  buildActivityTimeline,
  buildStageTableRows,
  buildStageTabs,
  buildSummaryMetrics,
  formatMoneyCents,
  parseDashboardStageParam,
  rollupFromDesk,
  stalledCount,
} from "./workspace-dashboard-metrics";

function minimalDesk(overrides: Partial<DeskPayload> = {}): DeskPayload {
  return {
    business: { id: "b1", name: "Test Biz", slug: "test-biz", templateId: "local_services" },
    agents: [],
    tasks: [],
    audit: [],
    leads: [],
    pins: [],
    computers: [],
    connections: { composioConfigured: false, apps: [], agentCapabilities: [] },
    limits: { tokens: 100_000 },
    pipelineSummary: { revenueBookedCents: 0, openPipelineCents: 0, currency: "USD" },
    revenueLedger: [],
    ...overrides,
  } as DeskPayload;
}

test("parseDashboardStageParam accepts known stages only", () => {
  assert.equal(parseDashboardStageParam("pipeline"), "pipeline");
  assert.equal(parseDashboardStageParam("REVENUE"), "revenue");
  assert.equal(parseDashboardStageParam("bogus"), null);
  assert.equal(parseDashboardStageParam(null), null);
});

test("formatMoneyCents uses currency and drops cents when whole dollars", () => {
  assert.equal(formatMoneyCents(25_000, "USD"), "$250");
  assert.equal(formatMoneyCents(25_050, "USD"), "$250.50");
});

test("rollupFromDesk counts open and won leads", () => {
  const leads: Lead[] = [
    {
      id: "l1",
      businessId: "b1",
      name: "A",
      phone: "",
      address: "",
      service: "Fence",
      source: "test",
      stage: "open",
      dealValueCents: 10_000,
      currency: "USD",
      stageUpdatedAt: 1,
      wonAt: null,
      createdAt: 1,
    },
    {
      id: "l2",
      businessId: "b1",
      name: "B",
      phone: "",
      address: "",
      service: "Gate",
      source: "test",
      stage: "won",
      dealValueCents: 5_000,
      currency: "USD",
      stageUpdatedAt: 2,
      wonAt: 2,
      createdAt: 2,
    },
    {
      id: "l3",
      businessId: "b1",
      name: "C",
      phone: "",
      address: "",
      service: "Deck",
      source: "test",
      stage: "lost",
      dealValueCents: null,
      currency: "USD",
      stageUpdatedAt: 3,
      wonAt: null,
      createdAt: 3,
    },
  ];
  const rollup = rollupFromDesk(
    minimalDesk({
      leads,
      pipelineSummary: { revenueBookedCents: 5_000, openPipelineCents: 10_000, currency: "USD" },
    }),
  );
  assert.equal(rollup.openLeadCount, 1);
  assert.equal(rollup.wonCount, 1);
  assert.equal(rollup.openPipelineCents, 10_000);
});

test("stalledCount includes waiting tasks and denied audit", () => {
  const desk = minimalDesk({
    tasks: [
      { id: "t1", status: "waiting_approval", instruction: "x", updatedAt: 1, createdAt: 1, toAgentId: "a1" },
      { id: "t2", status: "failed", instruction: "y", updatedAt: 1, createdAt: 1, toAgentId: "a1" },
    ],
    audit: [{ id: "e1", kind: "tool", decision: "denied", createdAt: 1, businessId: "b1", agentId: "a1", detail: "" }],
    agents: [
      {
        id: "a1",
        name: "Riley",
        role: "scout",
        rows: [{ id: "c1", kind: "card", createdAt: 1, body: { status: "pending", title: "OK?" } }],
      },
    ],
  } as unknown as DeskPayload);
  assert.equal(stalledCount(desk), 3);
});

test("buildSummaryMetrics exposes four executive metrics", () => {
  const metrics = buildSummaryMetrics(
    minimalDesk({
      pipelineSummary: { revenueBookedCents: 12_000, openPipelineCents: 40_000, currency: "USD" },
    }),
    { configured: false, devBypassActive: true },
  );
  assert.equal(metrics.length, 4);
  assert.deepEqual(
    metrics.map((m) => m.id),
    ["credits_spent", "revenue_won", "open_pipeline", "stalled"],
  );
  assert.equal(metrics[1]?.value, "$120");
  assert.equal(metrics[2]?.value, "$400");
});

test("buildStageTabs includes pipeline and revenue summaries", () => {
  const tabs = buildStageTabs(
    minimalDesk({
      leads: [
        {
          id: "l1",
          businessId: "b1",
          name: "Lead",
          phone: "",
          address: "",
          service: "Repair",
          source: "test",
          stage: "open",
          dealValueCents: 15_000,
          currency: "USD",
          stageUpdatedAt: 1,
          wonAt: null,
          createdAt: 1,
        },
      ],
      pipelineSummary: { revenueBookedCents: 0, openPipelineCents: 15_000, currency: "USD" },
    }),
  );
  const pipeline = tabs.find((t) => t.id === "pipeline");
  const revenue = tabs.find((t) => t.id === "revenue");
  assert.ok(pipeline?.summary?.includes("$150"));
  assert.ok(revenue?.summary?.includes("booked"));
});

test("buildStageTableRows pipeline maps lead value and revenue prefers ledger", () => {
  const lead = {
    id: "l1",
    businessId: "b1",
    name: "Sam",
    phone: "",
    address: "",
    service: "Roof",
    source: "test",
    stage: "open" as const,
    dealValueCents: 20_000,
    currency: "USD",
    stageUpdatedAt: 1,
    wonAt: null,
    createdAt: 1,
  };
  const pipelineRows = buildStageTableRows(minimalDesk({ leads: [lead] }), "pipeline");
  assert.equal(pipelineRows[0]?.primary, "Sam");
  assert.equal(pipelineRows[0]?.metric, "$200");

  const ledger: RevenueLedgerEntry[] = [
    {
      id: "r1",
      businessId: "b1",
      amountCents: 99_00,
      currency: "USD",
      source: "manual",
      refType: "lead",
      refId: "l1",
      summary: "Deposit",
      recordedAt: Date.now(),
      agentId: null,
    },
  ];
  const revenueRows = buildStageTableRows(minimalDesk({ leads: [lead], revenueLedger: ledger }), "revenue");
  assert.equal(revenueRows[0]?.primary, "Deposit");
  assert.equal(revenueRows[0]?.metric, "$99");
});

test("buildActivityTimeline returns one bar per day", () => {
  const bars = buildActivityTimeline(minimalDesk(), 7);
  assert.equal(bars.length, 7);
  assert.match(bars[0]?.dayKey ?? "", /^\d{4}-\d{2}-\d{2}$/);
});