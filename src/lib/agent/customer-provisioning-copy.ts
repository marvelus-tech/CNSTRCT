import type { IntegrationId } from "@/lib/deployment-integrations-types";
import type { ProvisioningJobStatus, ProvisioningProvider } from "../types";

/** Canonical owner-facing step labels (never vendor product names). */
export const CUSTOMER_STEP_LABELS: Record<ProvisioningProvider, string> = {
  composio: "Team tools",
  treg: "Prospecting",
  orgo: "Agent computers",
};

const VENDOR_WORD_RE = /\b(Orgo|Composio|Treg)\b/gi;

export function customerStepLabel(provider: ProvisioningProvider | string): string {
  if (provider === "orgo" || provider === "treg" || provider === "composio") {
    return CUSTOMER_STEP_LABELS[provider];
  }
  return String(provider);
}

/** Short subtitle while a step is running (stepper). */
export function customerStepBlurb(
  provider: ProvisioningProvider,
  status: ProvisioningJobStatus,
): string | undefined {
  if (status !== "running" && status !== "pending") return undefined;
  switch (provider) {
    case "composio":
      return "Connecting apps your agents can use (e.g. Gmail).";
    case "treg":
      return "Turning on research and lead tools for this business.";
    case "orgo":
      return "Starting secure computers where your agents work.";
    default:
      return undefined;
  }
}

export function customerDestroyBusinessBody(): string {
  return "This permanently removes this business, its agents, connected apps, prospecting limits, and agent computers. This cannot be undone.";
}

/** Strip vendor names from strings that may appear in owner UI (errors, tooltips). */
export function stripVendorNamesFromCustomerCopy(text: string): string {
  return text
    .replace(VENDOR_WORD_RE, (match) => {
      const lower = match.toLowerCase();
      if (lower === "orgo") return "agent computers";
      if (lower === "composio") return "team tools";
      if (lower === "treg") return "prospecting";
      return match;
    })
    .replace(/\borgo workspace\b/gi, "agent computers")
    .replace(/\bremote workspace\b/gi, "agent computers");
}

export function customerIntegrationChecklistLabel(id: IntegrationId): string {
  switch (id) {
    case "supabase":
      return "Sign-in";
    case "orgo":
      return "Agent computers (platform)";
    case "treg":
      return "Prospecting (platform)";
    case "composio":
      return "Team tools (platform)";
    case "llm":
      return "Live AI";
    default:
      return id;
  }
}

/** Footnote on ready business cards — agent computer connection state. */
export function customerAgentComputerFootnote(
  businessComputerId: string | null | undefined,
  keySet: boolean,
): string {
  if (businessComputerId) return "Agent computers connected";
  if (!keySet) return "Agent computers not configured";
  return "Agent computers not connected";
}