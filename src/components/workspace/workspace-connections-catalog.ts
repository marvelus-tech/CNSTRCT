import type { LucideIcon } from "lucide-react";
import { CreditCard, Mail, Phone } from "lucide-react";

import type { ConnectionState } from "@/lib/agent/adapters";
import type { DeskPayload } from "@/lib/desk";

export type AgentCapabilityId = DeskPayload["connections"]["agentCapabilities"][number]["id"];

export type CapabilityRowState = ConnectionState | "coming_soon";

export const AGENT_CAPABILITY_META: Record<
  AgentCapabilityId,
  { title: string; kicker: string; mission: string; icon: LucideIcon }
> = {
  agent_mail: {
    title: "Agent Mail",
    kicker: "Agent mail",
    mission: "Dedicated inbox for your crew (not your personal Gmail).",
    icon: Mail,
  },
  agent_pay: {
    title: "Agent Pay",
    kicker: "Agent pay",
    mission: "Virtual card agents use for approved purchases.",
    icon: CreditCard,
  },
  agent_phone: {
    title: "Agent Phone",
    kicker: "Agent phone",
    mission: "Outbound line for confirmations and lead follow-up.",
    icon: Phone,
  },
};

export function capabilityStateLabel(state: CapabilityRowState): string {
  switch (state) {
    case "connected":
      return "Connected";
    case "not_connected":
      return "Needs setup";
    case "not_configured":
      return "Not configured";
    case "expired":
      return "Expired";
    case "coming_soon":
      return "Coming soon";
  }
}

export function capabilityStatePillClass(state: CapabilityRowState): string {
  const base = "workspace-capability-state";
  switch (state) {
    case "connected":
      return `${base} workspace-capability-state--connected`;
    case "not_connected":
    case "expired":
      return `${base} workspace-capability-state--attention`;
    case "coming_soon":
      return `${base} workspace-capability-state--muted`;
    default:
      return `${base} workspace-capability-state--idle`;
  }
}

export function capabilityPrimaryCta(state: CapabilityRowState): { label: string; enabled: boolean } | null {
  switch (state) {
    case "not_connected":
      return { label: "Connect", enabled: true };
    case "not_configured":
      return { label: "Configure", enabled: true };
    case "connected":
      return { label: "Manage", enabled: true };
    case "expired":
      return { label: "Reconnect", enabled: true };
    case "coming_soon":
      return null;
    default:
      return null;
  }
}

/** Ops tab badge: actionable connection rows only. */
export function countActionableConnections(desk: DeskPayload): number {
  let n = 0;
  if (desk.connections.composioConfigured) {
    n += desk.connections.apps.filter((item) => item.state === "not_connected").length;
  }
  n += desk.connections.agentCapabilities.filter((item) => item.state === "not_connected").length;
  return n;
}

export function ownerGmailRow(desk: DeskPayload) {
  return desk.connections.apps.find((item) => item.toolkit === "gmail") ?? null;
}

export type { OwnerIntegrationCatalogId, OwnerIntegrationRow } from "@/lib/owner-integrations";

export type ModelProviderPayload = DeskPayload["modelProvider"];

const MOCK_MODEL_SETUP_HINT =
  "Set XAI_API_KEY (preferred) or OPENAI_API_KEY on Vercel Production and redeploy for live agents.";

export function modelProviderStateLabel(provider: ModelProviderPayload): string {
  if (!provider.live) return "Demo";
  return "Live";
}

export function modelProviderStatePillClass(provider: ModelProviderPayload): string {
  const base = "workspace-capability-state";
  if (!provider.live) return `${base} workspace-capability-state--muted`;
  return `${base} workspace-capability-state--connected`;
}

export function modelProviderCopy(provider: ModelProviderPayload): {
  kicker: string;
  title: string;
  summary: string;
  setupHint?: string;
} {
  if (provider.vendor === "xai") {
    return {
      kicker: "AI model",
      title: "Grok",
      summary: "Powers Bizzie and your crew.",
    };
  }
  if (provider.vendor === "openai") {
    return {
      kicker: "AI model",
      title: "OpenAI",
      summary: "Powers Bizzie and your crew via OpenAI.",
    };
  }
  return {
    kicker: "AI model",
    title: "Demo model",
    summary: "Scripted demo replies on this environment.",
    setupHint: MOCK_MODEL_SETUP_HINT,
  };
}