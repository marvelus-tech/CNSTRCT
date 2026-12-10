import { countActionableConnections } from "@/components/workspace/workspace-connections-catalog";
import type { WorkspaceOpsTab } from "@/components/workspace/workspace-nav";
import type { DeskPayload } from "@/lib/desk";
import { pinsUnseenCount } from "@/lib/workspace-pin-visit";

export type WorkspaceBillingStatus = {
  configured?: boolean;
  devBypassActive?: boolean;
  tokenCredits?: number | null;
  entitled?: boolean;
};

export function agentRoleLabel(agent: DeskPayload["agents"][number]): string {
  if (agent.role === "orchestrator") return "Chief of staff";
  return agent.title || agent.specialty || agent.role;
}

export function computeWorkspaceUsage(
  desk: DeskPayload,
  billing: WorkspaceBillingStatus | null,
): {
  tokensUsed: number;
  tokenCap: number;
  tokenPct: number;
  tokenCapReached: boolean;
  useAccountCredits: boolean;
} {
  const tokensUsed = desk.agents.reduce((sum, item) => sum + item.tokensUsed, 0);
  const deskCap = desk.limits.tokens * Math.max(desk.agents.length, 1);
  const accountCap =
    billing?.configured && !billing.devBypassActive && billing.tokenCredits ? billing.tokenCredits : null;
  const tokenCap = accountCap ?? deskCap;
  const tokenPct = tokenCap > 0 ? Math.min(100, Math.round((tokensUsed / tokenCap) * 100)) : 0;
  const tokenCapReached = tokenCap > 0 && tokensUsed >= tokenCap;
  return {
    tokensUsed,
    tokenCap,
    tokenPct,
    tokenCapReached,
    useAccountCredits: accountCap !== null,
  };
}

export type TeamActivityItem = {
  id: string;
  sortAt: number;
  agentName: string;
  agentRole: string;
  body: string;
  hudStyle: boolean;
};

function activityLabelFromRow(row: DeskPayload["agents"][number]["rows"][number]): string | null {
  if (row.kind === "message") {
    if (row.body.role === "user") return null;
    return String(row.body.text ?? "");
  }
  if (row.kind === "card") return null;
  if (row.kind === "tool-call" && (row.body.status === "done" || row.body.status === "error")) return null;
  if (row.kind === "event") return String(row.body.text ?? "Routine");
  if (row.kind === "notice") return String(row.body.text ?? "");
  return `${String(row.body.name || row.body.tool || "tool")} · ${String(row.body.status || row.body.summary || "")}`;
}

function isHudActivityRow(row: DeskPayload["agents"][number]["rows"][number]): boolean {
  return row.kind !== "message";
}

export function buildTeamActivityItems(desk: DeskPayload): TeamActivityItem[] {
  const items: TeamActivityItem[] = [];
  const agentsById = new Map(desk.agents.map((agent) => [agent.id, agent]));

  for (const agent of desk.agents) {
    if (agent.role === "orchestrator") continue;
    for (const row of agent.rows) {
      const body = activityLabelFromRow(row);
      if (!body) continue;
      items.push({
        id: `row-${agent.id}-${row.id}`,
        sortAt: row.createdAt,
        agentName: agent.name,
        agentRole: agent.role,
        body,
        hudStyle: isHudActivityRow(row),
      });
    }
  }

  for (const task of desk.tasks) {
    const toAgent = agentsById.get(task.toAgentId);
    items.push({
      id: `task-${task.id}`,
      sortAt: task.updatedAt ?? task.createdAt,
      agentName: toAgent?.name ?? "Specialist",
      agentRole: toAgent?.role ?? "scout",
      body: `Task ${task.status.replaceAll("_", " ")}: ${task.instruction}`,
      hudStyle: false,
    });
  }

  for (const event of desk.audit.slice(0, 8)) {
    const agent = event.agentId ? agentsById.get(event.agentId) : undefined;
    const summary =
      event.summary.trim() ||
      [event.kind, event.tool, event.decision].filter(Boolean).join(" · ") ||
      "Business event";
    items.push({
      id: `audit-${event.id}`,
      sortAt: event.createdAt,
      agentName: agent?.name ?? event.actor,
      agentRole: agent?.role ?? "scout",
      body: summary,
      hudStyle: true,
    });
  }

  items.sort((a, b) => a.sortAt - b.sortAt);
  return items;
}

export function specialistNames(desk: DeskPayload): string {
  return desk.agents
    .filter((agent) => agent.role !== "orchestrator")
    .map((agent) => agent.name)
    .join(", ");
}

export function settingsAttentionBadge(desk: DeskPayload): number | null {
  const pending = countActionableConnections(desk);
  return pending > 0 ? pending : null;
}

export function opsTabBadge(tab: WorkspaceOpsTab, desk: DeskPayload): number | null {
  switch (tab) {
    case "pins":
      return desk.business ? pinsUnseenCount(desk.business.id, desk.pins) : null;
    case "tasks": {
      const open = desk.tasks.filter((t) =>
        ["queued", "running", "waiting_approval"].includes(t.status),
      ).length;
      return open > 0 ? open : desk.tasks.length > 0 ? desk.tasks.length : null;
    }
    case "audit":
      return desk.audit.length > 0 ? desk.audit.length : null;
    default:
      return null;
  }
}

export type WorkspaceHeaderMeta = {
  city: string | null;
  teamLabel: string | null;
  connectionLabel: string | null;
  computerLabel: string | null;
  leadCount: number;
  ready: boolean;
};

export function buildWorkspaceHeaderMeta(desk: DeskPayload): WorkspaceHeaderMeta {
  const business = desk.business;
  if (!business) {
    return { city: null, teamLabel: null, connectionLabel: null, computerLabel: null, leadCount: 0, ready: false };
  }
  const ready = business.provisionStatus === "ready";
  const teamLabel = desk.agents.map((agent) => agent.name).join(", ");
  const gmailRow = desk.connections.apps.find((item) => item.toolkit === "gmail");
  const gmailState = gmailRow?.state ?? "not_configured";
  const connectionLabel = ready ? `Gmail ${gmailState.replaceAll("_", " ")}` : null;
  let computerLabel: string | null = null;
  if (ready) {
    const hasMachine = desk.computers.some((c) => c.role !== "orchestrator" && c.size !== "none");
    if (hasMachine) computerLabel = "Agent computers connected";
    else if (desk.computers.some((c) => c.role !== "orchestrator" && c.state === "not_configured")) {
      computerLabel = "Agent computers not configured";
    } else {
      computerLabel = "Agent computers not connected";
    }
  }
  return {
    city: business.city ?? null,
    teamLabel: teamLabel || null,
    connectionLabel,
    computerLabel,
    leadCount: desk.leads.length,
    ready,
  };
}