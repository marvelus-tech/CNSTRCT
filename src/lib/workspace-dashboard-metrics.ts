import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import { computeWorkspaceUsage } from "@/components/workspace/workspace-utils";
import type { DeskPayload } from "@/lib/desk";
import type { Lead, LeadStage, PipelineSummary, RevenueLedgerEntry } from "@/lib/types";

export type DashboardStage =
  | "pipeline"
  | "outreach"
  | "content"
  | "operations"
  | "approvals"
  | "revenue";

export const DASHBOARD_STAGE_ORDER: DashboardStage[] = [
  "pipeline",
  "outreach",
  "content",
  "operations",
  "approvals",
  "revenue",
];

const OPEN_STAGES: LeadStage[] = ["new", "qualified", "open"];
const MS_PER_DAY = 86_400_000;

export type DashboardSummaryMetricId = "credits_spent" | "revenue_won" | "open_pipeline" | "stalled";

export type DashboardSummaryMetric = {
  id: DashboardSummaryMetricId;
  label: string;
  value: string;
  hint: string;
  tone: "neutral" | "positive" | "active" | "warning";
};

export type DashboardStageTab = {
  id: DashboardStage;
  label: string;
  subtitle: string;
  count?: number;
  summary?: string;
};

export type TimelineDayBar = {
  dayKey: string;
  label: string;
  segments: { tone: "neutral" | "positive" | "active" | "warning"; weight: number }[];
};

export type DashboardRollup = PipelineSummary & {
  openLeadCount: number;
  wonCount: number;
};

export function parseDashboardStageParam(raw: string | null): DashboardStage | null {
  if (!raw) return null;
  const normalized = raw.toLowerCase();
  return DASHBOARD_STAGE_ORDER.includes(normalized as DashboardStage) ? (normalized as DashboardStage) : null;
}

export function formatMoneyCents(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

function pendingApprovalCards(desk: DeskPayload): number {
  let n = 0;
  for (const agent of desk.agents) {
    for (const row of agent.rows) {
      if (row.kind !== "card") continue;
      const body = row.body as { status?: string };
      if (body.status === "pending") n += 1;
    }
  }
  return n;
}

export function stalledCount(desk: DeskPayload): number {
  const waitingTasks = desk.tasks.filter((t) => t.status === "waiting_approval").length;
  const failedTasks = desk.tasks.filter((t) => t.status === "failed").length;
  const deniedAudit = desk.audit.filter((e) => e.decision === "denied").length;
  return Math.max(pendingApprovalCards(desk), waitingTasks) + failedTasks + deniedAudit;
}

export function rollupFromDesk(desk: DeskPayload): DashboardRollup {
  const fallbackCurrency = desk.business?.currency ?? "USD";
  const summary = desk.pipelineSummary ?? {
    revenueBookedCents: 0,
    openPipelineCents: 0,
    currency: fallbackCurrency,
  };
  let openLeadCount = 0;
  let wonCount = 0;
  for (const lead of desk.leads) {
    if (lead.stage === "won") wonCount += 1;
    else if (OPEN_STAGES.includes(lead.stage)) openLeadCount += 1;
  }
  return { ...summary, openLeadCount, wonCount };
}

export function buildSummaryMetrics(
  desk: DeskPayload,
  billing: WorkspaceBillingStatus | null,
): DashboardSummaryMetric[] {
  const rollup = rollupFromDesk(desk);
  const usage = computeWorkspaceUsage(desk, billing);
  const creditsLabel = usage.useAccountCredits ? "Token credits used" : "Tokens used";
  const stalled = stalledCount(desk);
  const { currency } = rollup;

  return [
    {
      id: "credits_spent",
      label: creditsLabel,
      value: usage.tokensUsed.toLocaleString(),
      hint: `${usage.tokenPct}% of cap`,
      tone: "neutral",
    },
    {
      id: "revenue_won",
      label: "Revenue booked",
      value: formatMoneyCents(rollup.revenueBookedCents, currency),
      hint: rollup.wonCount > 0 ? `${rollup.wonCount} won` : "Set deal value on win",
      tone: "positive",
    },
    {
      id: "open_pipeline",
      label: "Open pipeline",
      value: formatMoneyCents(rollup.openPipelineCents, currency),
      hint: `${rollup.openLeadCount} open leads`,
      tone: "active",
    },
    {
      id: "stalled",
      label: "Stalled",
      value: String(stalled),
      hint: "Waiting, failed, or denied",
      tone: "warning",
    },
  ];
}

function outreachTaskFilter(task: DeskPayload["tasks"][number]): boolean {
  const text = task.instruction.toLowerCase();
  return /outreach|email|reply|contact|shop|gmail|mail/.test(text);
}

function contentTaskFilter(task: DeskPayload["tasks"][number]): boolean {
  const text = task.instruction.toLowerCase();
  return /content|post|publish|pin|draft|social|caption/.test(text);
}

export function buildStageTabs(desk: DeskPayload): DashboardStageTab[] {
  const rollup = rollupFromDesk(desk);
  const outreachTasks = desk.tasks.filter(outreachTaskFilter);
  const contentTasks = desk.tasks.filter(contentTaskFilter);
  const opsTasks = desk.tasks.filter((t) => ["queued", "running"].includes(t.status));
  const approvals = stalledCount(desk);

  return [
    {
      id: "pipeline",
      label: "Pipeline",
      subtitle: "Leads and deal value",
      count: desk.leads.length,
      summary: `${formatMoneyCents(rollup.openPipelineCents, rollup.currency)} open`,
    },
    {
      id: "outreach",
      label: "Outreach",
      subtitle: "Contact and follow-up tasks",
      count: outreachTasks.length,
      summary: `${desk.tasks.filter((t) => t.status === "waiting_approval").length} awaiting`,
    },
    {
      id: "content",
      label: "Content",
      subtitle: "Drafts and publishing work",
      count: contentTasks.length,
    },
    {
      id: "operations",
      label: "Operations",
      subtitle: "Running work and computer time",
      count: opsTasks.length,
    },
    {
      id: "approvals",
      label: "Approvals",
      subtitle: "Needs your decision",
      count: approvals,
    },
    {
      id: "revenue",
      label: "Revenue",
      subtitle: "Booked and ledger lines",
      count: Math.max(desk.revenueLedger.length, rollup.wonCount),
      summary: `${formatMoneyCents(rollup.revenueBookedCents, rollup.currency)} booked`,
    },
  ];
}

export type DashboardTableRow = {
  id: string;
  authorInitials: string;
  primary: string;
  secondary?: string;
  metric?: string;
};

export function buildStageTableRows(desk: DeskPayload, stage: DashboardStage): DashboardTableRow[] {
  const rollup = rollupFromDesk(desk);
  switch (stage) {
    case "pipeline":
      return desk.leads.map((lead) => pipelineLeadRow(lead, rollup.currency));
    case "outreach":
      return desk.tasks.filter(outreachTaskFilter).map((task) => taskToRow(desk, task));
    case "content":
      return desk.tasks.filter(contentTaskFilter).map((task) => taskToRow(desk, task));
    case "operations":
      return desk.tasks
        .filter((t) => ["queued", "running", "reported"].includes(t.status))
        .map((task) => taskToRow(desk, task));
    case "approvals":
      return buildApprovalRows(desk);
    case "revenue":
      if (desk.revenueLedger.length > 0) {
        return desk.revenueLedger.map((line) => ledgerRow(line));
      }
      return desk.leads.filter((lead) => lead.stage === "won").map((lead) => pipelineLeadRow(lead, rollup.currency));
    default:
      return [];
  }
}

function pipelineLeadRow(lead: Lead, currency: string): DashboardTableRow {
  return {
    id: lead.id,
    authorInitials: lead.name,
    primary: lead.name,
    secondary: `${lead.service} · ${lead.stage}`,
    metric:
      lead.dealValueCents != null && lead.dealValueCents > 0
        ? formatMoneyCents(lead.dealValueCents, lead.currency || currency)
        : "No value",
  };
}

function ledgerRow(line: RevenueLedgerEntry): DashboardTableRow {
  return {
    id: line.id,
    authorInitials: line.source.slice(0, 2),
    primary: line.summary,
    secondary: line.source.replace(/_/g, " "),
    metric: formatMoneyCents(line.amountCents, line.currency),
  };
}

function taskToRow(desk: DeskPayload, task: DeskPayload["tasks"][number]): DashboardTableRow {
  const agent = desk.agents.find((a) => a.id === task.toAgentId);
  return {
    id: task.id,
    authorInitials: agent?.name ?? "?",
    primary: task.instruction.slice(0, 120),
    secondary: `${task.status} · ${agent?.name ?? "Specialist"}`,
    metric: new Date(task.updatedAt).toLocaleDateString(),
  };
}

function buildApprovalRows(desk: DeskPayload): DashboardTableRow[] {
  const rows: DashboardTableRow[] = [];
  for (const agent of desk.agents) {
    for (const row of agent.rows) {
      if (row.kind !== "card") continue;
      const body = row.body as { status?: string; title?: string; summary?: string };
      if (body.status !== "pending") continue;
      rows.push({
        id: row.id,
        authorInitials: agent.name,
        primary: body.title ?? "Approval needed",
        secondary: body.summary ?? agent.name,
        metric: "Pending",
      });
    }
  }
  for (const task of desk.tasks.filter((t) => t.status === "waiting_approval")) {
    rows.push(taskToRow(desk, task));
  }
  return rows;
}

function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toneForAudit(event: DeskPayload["audit"][number]): TimelineDayBar["segments"][number]["tone"] {
  if (event.decision === "denied" || event.kind.includes("fail")) return "warning";
  if (event.decision === "allowed" || event.kind.includes("won")) return "positive";
  return "active";
}

export function buildActivityTimeline(desk: DeskPayload, days = 14): TimelineDayBar[] {
  const now = Date.now();
  const start = now - (days - 1) * MS_PER_DAY;
  const buckets = new Map<string, TimelineDayBar["segments"]>();

  function add(ts: number, tone: TimelineDayBar["segments"][number]["tone"]) {
    if (ts < start) return;
    const key = dayKey(ts);
    const list = buckets.get(key) ?? [];
    list.push({ tone, weight: 1 });
    buckets.set(key, list);
  }

  for (const lead of desk.leads) add(lead.createdAt, "active");
  for (const task of desk.tasks) add(task.updatedAt, task.status === "failed" ? "warning" : "neutral");
  for (const event of desk.audit) add(event.createdAt, toneForAudit(event));
  for (const line of desk.revenueLedger) add(line.recordedAt, "positive");

  const bars: TimelineDayBar[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const ts = now - i * MS_PER_DAY;
    const key = dayKey(ts);
    const d = new Date(ts);
    bars.push({
      dayKey: key,
      label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      segments: buckets.get(key) ?? [],
    });
  }
  return bars;
}