import type { AgentRole } from "../types";

/**
 * Composio holds OAuth tokens. Orgo holds Linux computers.
 * Neither runs unless its key is set, and a missing key is not a successful send or a real VM.
 * Secrets are never written onto the VM.
 */

export const ORGO_SMALL = { cpu: 0.5, ram: 4, diskGb: 20, label: "Small" } as const;
export const ORGO_DESK = { cpu: 2, ram: 8, diskGb: 40, label: "Medium" } as const;

export const GMAIL_SEND_SLUG = "GMAIL_SEND_EMAIL";
/** Gmail tools exposed on direct-tools sessions when a connected account exists. */
export const GMAIL_MODEL_TOOLS = [GMAIL_SEND_SLUG] as const;

export type ConnectionState = "not_configured" | "not_connected" | "connected" | "expired";
export type ComputerState = "not_configured" | "not_connected" | "connected";

export interface DirectToolsSession {
  tenantUserId: string;
  sessionPreset: "direct_tools";
  manageConnections: { enable: false };
  sandbox: { enable: false };
  toolkits?: { enable: string[] };
  tools?: { gmail: { enable: string[] } };
  connectedAccounts?: { gmail: string[] };
}

export function composioTenantId(businessId: string) {
  return `biz_${businessId}`;
}

/** Composio `user_id` stored on the business row. No remote create call. */
export function composioUserId(businessId: string) {
  return `biz_${businessId}:integration`;
}

/** Treg budget dimension value for this business. */
export function tregCustomerTag(businessId: string) {
  return `biz_${businessId}`;
}

export function composioConfigured() {
  return Boolean(process.env.COMPOSIO_API_KEY);
}

export function orgoConfigured() {
  return Boolean(process.env.ORGO_API_KEY);
}

export function tregConfigured() {
  const token = process.env.TREG_TOKEN?.trim();
  const org = process.env.TREG_ORG_ID?.trim();
  return Boolean(token && org);
}

export function supabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function connectionState(input: {
  keySet: boolean;
  connectedAccountId: string | null;
  storedStatus?: string | null;
}): ConnectionState {
  if (input.storedStatus === "expired") return "expired";
  if (input.connectedAccountId) return "connected";
  if (!input.keySet) return "not_configured";
  return "not_connected";
}

export function computerState(computerId: string | null, keySet: boolean): ComputerState {
  if (computerId) return "connected";
  if (!keySet) return "not_configured";
  return "not_connected";
}

/** One Linux desk VM per business; specialists share it. */
export function orgoDeskLabel(businessComputerId: string | null | undefined, keySet: boolean) {
  if (businessComputerId) return "Orgo workspace connected";
  return `Orgo ${computerState(null, keySet).replaceAll("_", " ")}`;
}

export function sessionForRole(input: {
  businessId: string;
  role: AgentRole;
  connectedAccountId?: string | null;
}): DirectToolsSession {
  const base = {
    tenantUserId: composioUserId(input.businessId),
    sessionPreset: "direct_tools" as const,
    manageConnections: { enable: false as const },
    sandbox: { enable: false as const },
  };
  if (input.role === "orchestrator") {
    return { ...base, toolkits: { enable: [] } };
  }
  const session: DirectToolsSession = {
    ...base,
    toolkits: { enable: [] },
    tools: { gmail: { enable: input.connectedAccountId ? [...GMAIL_MODEL_TOOLS] : [] } },
  };
  if (input.connectedAccountId) session.connectedAccounts = { gmail: [input.connectedAccountId] };
  return session;
}

export type Delivery =
  | { delivered: false; reason: "not_configured" | "not_connected" | "sdk_not_loaded" | "provider_error"; detail?: string }
  | { delivered: true; logId: string };

function sendMessageFromArgs(args: Record<string, unknown>) {
  const to = String(args.to ?? "").trim();
  const body = String(args.body ?? "").trim();
  let subject = String(args.subject ?? "").trim();
  if (!subject && args.leadName) {
    const lead = String(args.leadName);
    const tradie = args.tradieName ? String(args.tradieName) : "a tradie";
    subject = `Introduction: ${lead} and ${tradie}`;
  }
  return { to, subject, body };
}

export async function deliverComposioSend(input: {
  businessId: string;
  role: AgentRole;
  connectedAccountId: string | null;
  args: Record<string, unknown>;
}): Promise<Delivery> {
  if (!composioConfigured()) {
    return { delivered: false, reason: "not_configured", detail: "Composio is not configured on this deployment." };
  }
  if (!input.connectedAccountId) {
    return { delivered: false, reason: "not_connected", detail: "Owner Gmail is not connected." };
  }
  const { to, subject, body } = sendMessageFromArgs(input.args);
  if (!to || !body) {
    return { delivered: false, reason: "provider_error", detail: "Send needs a recipient and message body." };
  }
  const { executeGmailSend } = await import("./composio");
  const result = await executeGmailSend({
    businessId: input.businessId,
    connectedAccountId: input.connectedAccountId,
    to,
    subject: subject || "(no subject)",
    body,
  });
  if (!result.ok) {
    if (result.reason === "sdk_not_loaded") {
      return { delivered: false, reason: "sdk_not_loaded", detail: result.error };
    }
    return { delivered: false, reason: "provider_error", detail: result.error };
  }
  return { delivered: true, logId: result.logId };
}

