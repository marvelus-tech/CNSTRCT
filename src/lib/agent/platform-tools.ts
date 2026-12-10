import type { Business } from "../types";
import { composioConfigured, connectionState, orgoConfigured, tregConfigured } from "./adapters";
import { listConnections } from "../store";
import { TREG_ROUTE_MAX_COST_MICRO } from "./treg";
import type { ProspectFeature } from "./treg-prospect";
import { researchUrlNeedsApproval } from "./web-research";

/** Legacy fragment; workspace maps this to Settings (Connections section). */
export const CONNECTIONS_DEEP_LINK_FRAGMENT = "#connections";
export const SETTINGS_DEEP_LINK_FRAGMENT = "#settings";

export type PlatformToolKind = "prospect" | "research";

export type PlatformConnectionKey =
  | "none"
  | "treg_platform"
  | "treg_budget"
  | "composio_gmail"
  | "orgo_computer";

export type PlatformPolicyClass = "ask" | "allow";

export interface PlatformToolDef {
  id: string;
  title: string;
  description: string;
  kind: PlatformToolKind;
  prospectFeature?: ProspectFeature;
  endpointId?: string;
  connection: PlatformConnectionKey;
  policy: PlatformPolicyClass;
  costHintMicro: number;
  /** Connections catalog row id for owner setup hints. */
  toolkitId: string;
}

const COMPANY_SEARCH_PROPS = {
  q: { type: "string", description: "Search query." },
  name: { type: "string" },
  industry: { type: "string" },
  technology: { type: "string" },
  domain: { type: "string" },
  country: { type: "string" },
  limit: { type: "number" },
};

const COMPANY_ENRICH_PROPS = {
  domain: { type: "string" },
  website: { type: "string" },
  name: { type: "string" },
  linkedin_url: { type: "string" },
  linkedin_handle: { type: "string" },
  email: { type: "string" },
};

const PEOPLE_SEARCH_PROPS = {
  q: { type: "string" },
  company_domain: { type: "string" },
  title: { type: "string" },
  full_name: { type: "string" },
  country: { type: "string" },
  location: { type: "string" },
  limit: { type: "number" },
  keywords: { type: "string" },
  cursor: { type: "string" },
};

const EMAIL_FIND_PROPS = {
  domain: { type: "string" },
  full_name: { type: "string" },
  first_name: { type: "string" },
  last_name: { type: "string" },
  linkedin_url: { type: "string" },
  linkedin_handle: { type: "string" },
};

const EMAIL_VERIFY_PROPS = {
  email: { type: "string", description: "Address to verify." },
};

const RESEARCH_PROPS = {
  url: {
    type: "string",
    description: "Public https URL to read. This is not a Marketplace post and not a shell command.",
  },
  query: { type: "string", description: "Optional focus for extracting notes from the page." },
};

export const PLATFORM_TOOLS: Record<string, PlatformToolDef> = {
  prospect_companies_search: {
    id: "prospect_companies_search",
    title: "search companies",
    description: "Find companies via the prospecting API (costs credits). Owner approval required.",
    kind: "prospect",
    prospectFeature: "companies-search",
    endpointId: "treg.companies.search",
    connection: "treg_budget",
    policy: "ask",
    costHintMicro: TREG_ROUTE_MAX_COST_MICRO["treg.companies.search"] ?? 300_000,
    toolkitId: "prospecting",
  },
  prospect_companies_enrich: {
    id: "prospect_companies_enrich",
    title: "enrich a company",
    description: "Firmographics for one company via the prospecting API. Owner approval required.",
    kind: "prospect",
    prospectFeature: "companies-enrich",
    endpointId: "treg.companies.enrich",
    connection: "treg_budget",
    policy: "ask",
    costHintMicro: TREG_ROUTE_MAX_COST_MICRO["treg.companies.enrich"] ?? 250_000,
    toolkitId: "prospecting",
  },
  prospect_people_search: {
    id: "prospect_people_search",
    title: "search people",
    description: "Find people at a company via the prospecting API. Owner approval required.",
    kind: "prospect",
    prospectFeature: "people-search",
    endpointId: "treg.people.search",
    connection: "treg_budget",
    policy: "ask",
    costHintMicro: TREG_ROUTE_MAX_COST_MICRO["treg.people.search"] ?? 100_000,
    toolkitId: "prospecting",
  },
  prospect_email_find: {
    id: "prospect_email_find",
    title: "find a work email",
    description: "Look up a work email via the prospecting API. Owner approval required.",
    kind: "prospect",
    prospectFeature: "email-find",
    endpointId: "treg.people.email.find",
    connection: "treg_budget",
    policy: "ask",
    costHintMicro: TREG_ROUTE_MAX_COST_MICRO["treg.people.email.find"] ?? 150_000,
    toolkitId: "prospecting",
  },
  prospect_email_verify: {
    id: "prospect_email_verify",
    title: "verify an email",
    description: "Check deliverability via the prospecting API. Owner approval required.",
    kind: "prospect",
    prospectFeature: "email-verify",
    endpointId: "treg.people.email.verify",
    connection: "treg_budget",
    policy: "ask",
    costHintMicro: TREG_ROUTE_MAX_COST_MICRO["treg.people.email.verify"] ?? 34_000,
    toolkitId: "prospecting",
  },
  web_research: {
    id: "web_research",
    title: "research a web page",
    description:
      "Read a public https page for research notes. Needs the business computer. Off-allowlist URLs wait for owner approval. Does not post to Marketplace or run shell.",
    kind: "research",
    connection: "orgo_computer",
    policy: "ask",
    costHintMicro: 0,
    toolkitId: "web_research",
  },
  browse_page: {
    id: "browse_page",
    title: "open a web page",
    description:
      "Fetch a public https page on the research path. Needs the business computer. Off-allowlist URLs wait for owner approval. Does not post to Marketplace or run shell.",
    kind: "research",
    connection: "orgo_computer",
    policy: "ask",
    costHintMicro: 0,
    toolkitId: "web_research",
  },
};

export const PLATFORM_TOOL_IDS = Object.keys(PLATFORM_TOOLS);

/** Platform tools specialists may call (orchestrator stays delegate-only). */
export const SPECIALIST_PLATFORM_TOOL_IDS = [...PLATFORM_TOOL_IDS];

const SCHEMA_PROPS: Record<string, Record<string, { type: string; description?: string }>> = {
  prospect_companies_search: COMPANY_SEARCH_PROPS,
  prospect_companies_enrich: COMPANY_ENRICH_PROPS,
  prospect_people_search: PEOPLE_SEARCH_PROPS,
  prospect_email_find: EMAIL_FIND_PROPS,
  prospect_email_verify: EMAIL_VERIFY_PROPS,
  web_research: RESEARCH_PROPS,
  browse_page: RESEARCH_PROPS,
};

export function isResearchTool(name: string) {
  return PLATFORM_TOOLS[name]?.kind === "research";
}

export function isPlatformTool(name: string) {
  return name in PLATFORM_TOOLS;
}

export function platformToolDef(name: string): PlatformToolDef | null {
  return PLATFORM_TOOLS[name] ?? null;
}

export function platformPolicyTitle(name: string) {
  const def = PLATFORM_TOOLS[name];
  if (!def) return name.replaceAll("_", " ");
  if (!def.costHintMicro) return def.title;
  const dollars = (def.costHintMicro / 1_000_000).toFixed(2);
  return `${def.title} (up to about $${dollars} per call)`;
}

export function platformToolSchemas() {
  return PLATFORM_TOOL_IDS.map((id) => {
    const def = PLATFORM_TOOLS[id]!;
    const properties = SCHEMA_PROPS[id] ?? {};
    return {
      type: "function" as const,
      function: {
        name: id,
        description: def.description,
        parameters: {
          type: "object",
          properties,
          ...(def.kind === "research" ? { required: ["url"] } : {}),
          additionalProperties: false,
        },
      },
    };
  });
}

/** Allowlisted research URLs may run; off-allowlist stays ask. */
export function researchPolicyDecision(toolName: string, args?: Record<string, unknown>): PlatformPolicyClass {
  if (!isResearchTool(toolName)) return "ask";
  const url = String(args?.url ?? "");
  if (!url) return "ask";
  return researchUrlNeedsApproval(url) ? "ask" : "allow";
}

export type ConnectionRequiredPayload = {
  connectionKey: PlatformConnectionKey;
  toolkitId: string;
  connectionsHref: string;
  cardTitle: string;
  cardDetail: string;
  ownerMessage: string;
};

export type PlatformConnectionCheck =
  | { ok: true }
  | { ok: false; payload: ConnectionRequiredPayload };

function connectionsPath(businessId: string) {
  return `/workspace/${encodeURIComponent(businessId)}${CONNECTIONS_DEEP_LINK_FRAGMENT}`;
}

/** Resolve whether this business can run a platform tool (no throw). */
export function checkPlatformConnection(business: Business, toolId: string): PlatformConnectionCheck {
  const def = PLATFORM_TOOLS[toolId];
  if (!def) return { ok: true };
  const href = connectionsPath(business.id);
  if (def.connection === "treg_budget" || def.connection === "treg_platform") {
    if (!tregConfigured()) {
      return {
        ok: false,
        payload: {
          connectionKey: "treg_platform",
          toolkitId: "prospecting",
          connectionsHref: href,
          cardTitle: "Prospecting needs platform setup",
          cardDetail:
            "Server keys for prospecting are missing on this deployment. Open Connections to see status, or ask your operator to finish platform setup.",
          ownerMessage:
            "I cannot run prospecting yet. Prospecting is not configured on this deployment. Open Connections in the workspace sidebar.",
        },
      };
    }
    if (business.tregBudgetStatus !== "set") {
      return {
        ok: false,
        payload: {
          connectionKey: "treg_budget",
          toolkitId: "prospecting",
          connectionsHref: href,
          cardTitle: "Finish prospecting setup",
          cardDetail:
            "This business does not have a prospecting budget yet. Open Connections and wait for prospecting setup to complete, then try again.",
          ownerMessage:
            "I cannot run prospecting yet. Open Connections and finish prospecting setup for this business.",
        },
      };
    }
  }
  if (def.connection === "orgo_computer") {
    if (!orgoConfigured()) {
      return {
        ok: false,
        payload: {
          connectionKey: "orgo_computer",
          toolkitId: "web_research",
          connectionsHref: href,
          cardTitle: "Web research needs platform setup",
          cardDetail:
            "Agent computers are not configured on this deployment. Open Connections to see status, or ask your operator to finish platform setup.",
          ownerMessage:
            "I cannot research the web yet. Agent computers are not configured on this deployment. Open Connections in the workspace sidebar.",
        },
      };
    }
    if (!business.orgoComputerId) {
      return {
        ok: false,
        payload: {
          connectionKey: "orgo_computer",
          toolkitId: "web_research",
          connectionsHref: href,
          cardTitle: "Finish computer setup",
          cardDetail:
            "Web research needs the business computer. Open Connections and wait for agent computers to finish setup, then try again. This reads public pages only; it does not post to Marketplace.",
          ownerMessage:
            "I cannot research the web yet. Open Connections and finish computer setup for this business.",
        },
      };
    }
  }
  return { ok: true };
}

/** Resolve a connected Gmail account id for sends, if any. */
export async function gmailConnectedAccountId(businessId: string): Promise<string | null> {
  const connections = await listConnections(businessId);
  const gmail = connections.find((item) => item.toolkit === "gmail");
  return gmail?.connectedAccountId ?? null;
}

/** Owner Gmail must be connected before send_outreach / send_match. */
export async function checkGmailConnection(business: Business): Promise<PlatformConnectionCheck> {
  const href = connectionsPath(business.id);
  if (!composioConfigured()) {
    return {
      ok: false,
      payload: {
        connectionKey: "composio_gmail",
        toolkitId: "gmail",
        connectionsHref: href,
        cardTitle: "Gmail needs platform setup",
        cardDetail:
          "Gmail send is not configured on this deployment. Open Connections to see status, or ask your operator to enable owner email.",
        ownerMessage:
          "I cannot send email yet. Gmail send is not configured on this deployment. Open Connections in the workspace sidebar.",
      },
    };
  }
  const connections = await listConnections(business.id);
  const gmail = connections.find((item) => item.toolkit === "gmail");
  const state = connectionState({
    keySet: true,
    connectedAccountId: gmail?.connectedAccountId ?? null,
    storedStatus: gmail?.status,
  });
  if (state === "connected" && gmail?.connectedAccountId) {
    return { ok: true };
  }
  const detail =
    state === "expired"
      ? "Your Gmail connection expired. Open Connections and reconnect so approved sends can go out from your inbox."
      : "Connect your Gmail in Connections so approved outreach and match emails send as you.";
  return {
    ok: false,
    payload: {
      connectionKey: "composio_gmail",
      toolkitId: "gmail",
      connectionsHref: href,
      cardTitle: state === "expired" ? "Reconnect Gmail" : "Connect Gmail to send",
      cardDetail: detail,
      ownerMessage:
        "I cannot send email yet. Connect Gmail in Connections, then try again or ask the owner to approve the send once Gmail is linked.",
    },
  };
}