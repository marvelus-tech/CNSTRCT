import type { IntegrationId } from "@/lib/deployment-integrations-types";
import type { ProvisioningJobStatus, ProvisioningProvider } from "../types";

/** Canonical owner-facing step labels (never vendor product names). */
export const CUSTOMER_STEP_LABELS: Record<ProvisioningProvider, string> = {
  composio: "Team tools",
  treg: "Prospecting",
  orgo: "Agent computers",
};

const VENDOR_WORD_RE = /\b(Orgo|Composio|Treg)\b/gi;

const DESTROY_GENERIC =
  "We couldn't remove this business right now. It was kept so you can try again.";

export type CustomerDestroyFailure =
  | "not_found"
  | "composio"
  | "legacy_orgo"
  | "unsafe_computer_id"
  | "missing_orgo_key"
  | "generic";

/** Owner-visible destroy failure copy — never echoes vendor paths or API bodies. */
export function customerDestroyError(code: CustomerDestroyFailure): string {
  switch (code) {
    case "not_found":
      return "Business not found.";
    case "composio":
      return "We couldn't disconnect team tools. This business was kept. Try again.";
    case "legacy_orgo":
      return "We couldn't release agent computers. This business was kept. Try again.";
    case "unsafe_computer_id":
      return "We couldn't verify agent computer ids. This business was kept.";
    case "missing_orgo_key":
      return "Agent computers are still on file and couldn't be removed. This business was kept.";
    case "generic":
    default:
      return DESTROY_GENERIC;
  }
}

/** True when error text must not be shown in owner UI (vendor names, HTTP paths, raw API). */
export function looksLikeVendorOrApiLeak(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const allowlisted = new Set([
    "Business not found.",
    "The sample business stays.",
    "Sign in first.",
    customerDestroyError("composio"),
    customerDestroyError("legacy_orgo"),
    customerDestroyError("unsafe_computer_id"),
    customerDestroyError("missing_orgo_key"),
    customerDestroyError("generic"),
  ]);
  if (allowlisted.has(trimmed)) return false;
  if (VENDOR_WORD_RE.test(trimmed)) return true;
  if (/\b(GET|POST|PUT|DELETE|PATCH)\s+\//i.test(trimmed)) return true;
  if (/\/api\/|connected_accounts|tool_router/i.test(trimmed)) return true;
  if (/This business was kept|could not be removed/i.test(trimmed)) return true;
  return false;
}

/** Use in modals when displaying server errors — blocks leaks from older deployments. */
export function customerSafeOwnerError(text: string, fallback: string): string {
  return looksLikeVendorOrApiLeak(text) ? fallback : text.trim() || fallback;
}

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