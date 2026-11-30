import { countActionableConnections } from "@/components/workspace/workspace-connections-catalog";
import type { DeskPayload } from "@/lib/desk";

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

export function opsTabBadge(
  tab: "connections" | "computers" | "routines" | "audit" | "leads",
  desk: DeskPayload,
): number | null {
  switch (tab) {
    case "connections": {
      const pending = countActionableConnections(desk);
      return pending > 0 ? pending : null;
    }
    case "computers":
      return desk.computers.filter((c) => c.role !== "orchestrator" && c.size !== "none").length || null;
    case "routines": {
      const n = desk.agents.reduce((sum, a) => sum + a.routines.length, 0);
      return n > 0 ? n : null;
    }
    case "audit":
      return desk.audit.length > 0 ? desk.audit.length : null;
    case "leads":
      return desk.leads.length > 0 ? desk.leads.length : null;
    default:
      return null;
  }
}