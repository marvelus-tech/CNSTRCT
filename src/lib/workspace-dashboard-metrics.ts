import type { DeskPayload } from "@/lib/desk";
import type { AuditEvent, Lead, WorkTask } from "@/lib/types";
import type { WorkspaceBillingStatus } from "@/components/workspace/workspace-utils";
import { computeWorkspaceUsage } from "@/components/workspace/workspace-utils";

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

export type LeadPipelineStage = "new" | "qualified" | "open" | "won" | "lost";

/** Optional until pipeline migration lands; read via helpers below. */
export type LeadWithPipeline = Lead & {
  stage?: LeadPipelineStage;
  deal_value_cents?: number | null;
  currency?: string;
  stage_updated_at?: number;
  won_at?: number;
};

export type RevenueLedgerLine = {
  id: string;
  amount_cents: number;
  currency: string;
  source: "pipeline_won" | "manual" | "stripe";
  ref_type?: string;
  ref_id?: string | null;
  summary: string;
  recorded_at: number;
};

export type PipelineSummaryRollup = {
  openPipelineCents: number;
  revenueBookedCents: number;
  wonCount: number;
  openLeadCount: number;
};

export type DashboardDesk = DeskPayload & {
  pipelineSummary?: PipelineSummaryRollup;
  revenueLedger?: RevenueLedgerLine[];
};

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

export type DashboardActivityRow = {
  id: string;
  at: number;
  label: string;
  meta?: string;
  tone: "neutral" | "positive" | "active" | "warning";
};

const OPEN_STAGES: LeadPipelineStage[] = ["new", "qualified", "open"];
const MS_PER_DAY = 86_400_000;

export function parseDashboardStageParam(raw: string | null): DashboardStage | null {
  if (!raw) return null;
  const normalized = raw.toLowerCase();
  return DASHBOARD_STAGE_ORDER.includes(normalized as DashboardStage) ? (normalized as DashboardStage) : null;
}

export function leadPipelineStage(lead: Lead): LeadPipelineStage {
  return (lead as LeadWithPipeline).stage ?? "new";
}

export function leadDealValueCents(lead: Lead): number | null {
  const cents = (lead as LeadWithPipeline).deal_value_cents;
  return typeof cents === "number" && cents > 0 ? cents : null;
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

function rollupFromDesk(desk: DashboardDesk): PipelineSummaryRollup {
  if (desk.pipelineSummary) return desk.pipelineSummary;
  let openPipelineCents = 0;
  let revenueBookedCents = 0;
  let wonCount = 0;
  let openLeadCount = 0;
  for (const lead of desk.leads) {
    const stage = leadPipelineStage(lead);
    const value = leadDealValueCents(lead);
    if (stage === "won") {
      wonCount += 1;
      if (value) revenueBookedCents += value;
    } else if (OPEN_STAGES.includes(stage)) {
      openLeadCount += 1;
      if (value) openPipelineCents += value;
    }
  }
  const ledger = desk.revenueLedger ?? [];
  if (ledger.length > 0) {
    revenueBookedCents = ledger.reduce((sum, line) => sum + line.amount_cents, 0);
  }
  return { openPipelineCents, revenueBookedCents, wonCount, openLeadCount };
}

export function buildSummaryMetrics(
  desk: DashboardDesk,
  billing: WorkspaceBillingStatus | null,
): DashboardSummaryMetric[] {
  const rollup = rollupFromDesk(desk);
  const usage = computeWorkspaceUsage(desk, billing);
  const creditsLabel = usage.useAccountCredits ? "Token credits used" : "Tokens used";
  const stalled = stalledCount(desk);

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
      value: formatMoneyCents(rollup.revenueBookedCents),
      hint: rollup.wonCount > 0 ? `${rollup.wonCount} won` : "Set deal value on win",
      tone: "positive",
    },
    {
      id: "open_pipeline",
      label: "Open pipeline",
      value: formatMoneyCents(rollup.openPipelineCents),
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

function outreachTaskFilter(task: WorkTask): boolean {
  const text = task.instruction.toLowerCase();
  return /outreach|email|reply|contact|shop|gmail|mail/.test(text);
}

function contentTaskFilter(task: WorkTask): boolean {
  const text = task.instruction.toLowerCase();
  return /content|post|publish|pin|draft|social|caption/.test(text);
}

export function buildStageTabs(desk: DashboardDesk): DashboardStageTab[] {
  const rollup = rollupFromDesk(desk);
  const outreachTasks = desk.tasks.filter(outreachTaskFilter);
  const contentTasks = desk.tasks.filter(contentTaskFilter);
  const opsTasks = desk.tasks.filter((t) => ["queued", "running"].includes(t.status));
  const approvals = stalledCount(desk);
  const ledgerCount = (desk.revenueLedger ?? []).length;

  return [
    {
      id: "pipeline",
      label: "Pipeline",
      subtitle: "Leads and deal value",
      count: desk.leads.length,
      summary: formatMoneyCents(rollup.openPipelineCents) + " open",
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
      count: Math.max(ledgerCount, rollup.wonCount),
      summary: formatMoneyCents(rollup.revenueBookedCents) + " booked",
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

export function buildStageTableRows(desk: DashboardDesk, stage: DashboardStage): DashboardTableRow[] {
  switch (stage) {
    case "pipeline":
      return desk.leads.map((lead) => {
        const stageLabel = leadPipelineStage(lead);
        const value = leadDealValueCents(lead);
        return {
          id: lead.id,
          authorInitials: lead.name,
          primary: lead.name,
          secondary: `${lead.service} · ${stageLabel}`,
          metric: value ? formatMoneyCents(value) : "No value",
        };
      });
    case "outreach":
      return desk.tasks
        .filter(outreachTaskFilter)
        .map((task) => taskToRow(desk, task));
    case "content":
      return desk.tasks.filter(contentTaskFilter).map((task) => taskToRow(desk, task));
    case "operations":
      return desk.tasks
        .filter((t) => ["queued", "running", "reported"].includes(t.status))
        .map((task) => taskToRow(desk, task));
    case "approvals":
      return buildApprovalRows(desk);
    case "revenue": {
      const ledger = desk.revenueLedger ?? [];
      if (ledger.length > 0) {
        return ledger.map((line) => ({
          id: line.id,
          authorInitials: line.source.slice(0, 2),
          primary: line.summary,
          secondary: line.source.replace(/_/g, " "),
          metric: formatMoneyCents(line.amount_cents, line.currency),
        }));
      }
      return desk.leads
        .filter((lead) => leadPipelineStage(lead) === "won")
        .map((lead) => {
          const value = leadDealValueCents(lead);
          return {
            id: lead.id,
            authorInitials: lead.name,
            primary: lead.name,
            secondary: "Won from pipeline",
            metric: value ? formatMoneyCents(value) : "Set deal value",
          };
        });
    }
    default:
      return [];
  }
}

function taskToRow(desk: DeskPayload, task: WorkTask): DashboardTableRow {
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

function toneForAudit(event: AuditEvent): DashboardActivityRow["tone"] {
  if (event.decision === "denied" || event.kind.includes("fail")) return "warning";
  if (event.decision === "allowed" || event.kind.includes("won")) return "positive";
  return "active";
}

export function buildActivityTimeline(desk: DashboardDesk, days = 14): TimelineDayBar[] {
  const now = Date.now();
  const start = now - (days - 1) * MS_PER_DAY;
  const buckets = new Map<string, TimelineDayBar["segments"]>();

  function add(ts: number, tone: TimelineDayBar["segments"][number]["tone"], weight = 1) {
    if (ts < start) return;
    const key = dayKey(ts);
    const list = buckets.get(key) ?? [];
    list.push({ tone, weight });
    buckets.set(key, list);
  }

  for (const lead of desk.leads) add(lead.createdAt, "active");
  for (const task of desk.tasks) add(task.updatedAt, task.status === "failed" ? "warning" : "neutral");
  for (const event of desk.audit) add(event.createdAt, toneForAudit(event));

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

export function buildRecentActivity(desk: DashboardDesk, limit = 8): DashboardActivityRow[] {
  const items: DashboardActivityRow[] = [];
  for (const lead of desk.leads) {
    items.push({
      id: `lead-${lead.id}`,
      at: lead.createdAt,
      label: `Lead: ${lead.name}`,
      meta: lead.service,
      tone: "active",
    });
  }
  for (const task of desk.tasks) {
    items.push({
      id: `task-${task.id}`,
      at: task.updatedAt,
      label: task.instruction.slice(0, 80),
      meta: task.status,
      tone: task.status === "failed" ? "warning" : "neutral",
    });
  }
  for (const event of desk.audit) {
    items.push({
      id: `audit-${event.id}`,
      at: event.createdAt,
      label: event.summary,
      meta: event.kind,
      tone: toneForAudit(event),
    });
  }
  return items.sort((a, b) => b.at - a.at).slice(0, limit);
}