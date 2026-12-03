import { composioConfigured, orgoConfigured, tregConfigured, type ConnectionState } from "@/lib/agent/adapters";
import type { Business } from "@/lib/types";
export type OwnerIntegrationCatalogId = "gmail" | "prospecting" | "web_research" | "meta_facebook";

export type CapabilityRowState = ConnectionState | "coming_soon";

export type OwnerIntegrationRow = {
  id: OwnerIntegrationCatalogId;
  toolkit: string;
  title: string;
  kicker: string;
  mission: string;
  connectable: boolean;
  phase: "live" | "coming_soon";
  state: CapabilityRowState;
  summary: string;
};

type OwnerIntegrationsContext = {
  business: Business | null;
  composioConfigured: boolean;
  orgoConfigured?: boolean;
  gmailApps: Array<{
    toolkit: string;
    state: ConnectionState;
    connectedAccountId: string | null;
  }>;
};

export const OWNER_INTEGRATION_CATALOG: Array<
  Omit<OwnerIntegrationRow, "state" | "summary">
> = [
  {
    id: "gmail",
    toolkit: "gmail",
    title: "Gmail",
    kicker: "Owner mail",
    mission: "Send as you via OAuth. Bizzie's crew drafts; you approve each send.",
    connectable: true,
    phase: "live",
  },
  {
    id: "prospecting",
    toolkit: "prospecting",
    title: "Prospecting",
    kicker: "Platform data",
    mission: "Company and email research for your scout. Uses your business prospecting budget.",
    connectable: false,
    phase: "live",
  },
  {
    id: "web_research",
    toolkit: "web_research",
    title: "Web research",
    kicker: "Public pages",
    mission:
      "Read public pages when agent computers are ready. This is not Marketplace posting and not a shell command.",
    connectable: false,
    phase: "live",
  },
  {
    id: "meta_facebook",
    toolkit: "meta_facebook",
    title: "Meta / Facebook",
    kicker: "Research APIs",
    mission: "Page and ads APIs for market research. This does not automate Marketplace.",
    connectable: false,
    phase: "coming_soon",
  },
];

function gmailRow(ctx: OwnerIntegrationsContext) {
  return ctx.gmailApps.find((item) => item.toolkit === "gmail") ?? null;
}

function prospectingStateAndSummary(business: Business | null): { state: CapabilityRowState; summary: string } {
  if (!tregConfigured()) {
    return {
      state: "not_configured",
      summary: "Prospecting keys are not set on this deployment. Your operator can enable them on Vercel.",
    };
  }
  if (!business) {
    return { state: "not_connected", summary: "Prospecting unlocks after business setup finishes." };
  }
  if (business.tregBudgetStatus === "set") {
    return { state: "connected", summary: "Prospecting budget is active for this business." };
  }
  if (business.tregBudgetStatus === "failed") {
    return {
      state: "not_connected",
      summary: "Prospecting setup failed. Retry biz provisioning or contact support.",
    };
  }
  return {
    state: "not_connected",
    summary: "Prospecting finishes when the provisioning job sets your business budget.",
  };
}

function webResearchStateAndSummary(
  business: Business | null,
  orgoKey: boolean,
): { state: CapabilityRowState; summary: string } {
  if (!orgoKey) {
    return {
      state: "not_configured",
      summary: "Agent computers are not configured on this deployment. Web research stays off until they are.",
    };
  }
  if (!business?.orgoComputerId) {
    return {
      state: "not_connected",
      summary:
        "Web research unlocks when agent computers finish setup. This reads public pages only; it does not post to Marketplace.",
    };
  }
  return {
    state: "connected",
    summary:
      "Web research can read public pages. Off-allowlist URLs still wait for your approval. This is not Marketplace automation.",
  };
}

function gmailSummary(state: CapabilityRowState): string {
  if (!composioConfigured()) {
    return "Gmail send is not configured on this deployment.";
  }
  if (state === "connected") {
    return "Connected. Approved sends go out from your inbox.";
  }
  if (state === "expired") {
    return "Connection expired. Reconnect so approved sends can send again.";
  }
  return "Connect so approved outreach and match emails send as you.";
}

export function buildOwnerIntegrationRows(ctx: OwnerIntegrationsContext): OwnerIntegrationRow[] {
  const gmail = gmailRow(ctx);
  const gmailState = gmail?.state ?? (ctx.composioConfigured ? "not_connected" : "not_configured");
  const prospect = prospectingStateAndSummary(ctx.business);
  const research = webResearchStateAndSummary(ctx.business, ctx.orgoConfigured ?? orgoConfigured());
  return OWNER_INTEGRATION_CATALOG.map((row) => {
    if (row.id === "gmail") {
      return { ...row, state: gmailState, summary: gmailSummary(gmailState) };
    }
    if (row.id === "prospecting") {
      return { ...row, state: prospect.state, summary: prospect.summary };
    }
    if (row.id === "web_research") {
      return { ...row, state: research.state, summary: research.summary };
    }
    return { ...row, state: "coming_soon" as const, summary: row.mission };
  });
}

export function ownerIntegrationsScopeNote(ctx: OwnerIntegrationsContext): string {
  const gmailConnected = gmailRow(ctx)?.state === "connected";
  if (!composioConfigured()) {
    return "Gmail send is not configured on this deployment.";
  }
  if (gmailConnected) {
    return "Approved outreach and match sends use your connected Gmail.";
  }
  return "Connect Gmail under Owner integrations to send approved emails.";
}