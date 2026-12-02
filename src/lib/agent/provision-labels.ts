import type { ProvisionStatus, ProvisioningJobStatus, ProvisioningProvider } from "../types";
import { redactProvisioningError } from "./redact";

const PROVIDER_CUSTOMER_NAME: Record<ProvisioningProvider, string> = {
  composio: "Composio",
  treg: "Prospecting",
  orgo: "Orgo",
};

function matchesOrgIdMisconfig(raw: string): boolean {
  const lower = raw.toLowerCase();
  if (/org id must be numeric|not org slug|must be integer/i.test(raw)) return true;
  if (/org[_\s-]?id/i.test(lower) && /integer|numeric|digit|number|not a number/i.test(lower)) return true;
  if (lower.includes("422") && /org/.test(lower) && /integer|number|numeric/.test(lower)) return true;
  return false;
}

/** Owner-facing copy from a provisioning job last_error — never echoes secrets. */
export function customerProvisionError(
  provider: ProvisioningProvider | string,
  lastError: string | null | undefined,
): string {
  const raw = (lastError ?? "").trim();
  const providerName =
    provider === "orgo" || provider === "treg" || provider === "composio"
      ? PROVIDER_CUSTOMER_NAME[provider]
      : String(provider);

  if (!raw) {
    return `Something went wrong on the ${providerName} step. Try again.`;
  }

  const lower = raw.toLowerCase();
  if (matchesOrgIdMisconfig(raw)) {
    return "We couldn't connect prospecting (account setup). Our team has been notified. Try again.";
  }
  if (/treg_token|treg_org_id|not set|not configured|isn't enabled/i.test(lower)) {
    return "Prospecting isn't enabled for this environment.";
  }
  if (/empty.*budget|daily_cap|budget.*required/i.test(lower)) {
    return "We couldn't set up prospecting limits for this business. Try again.";
  }

  return `Something went wrong on the ${providerName} step. Try again.`;
}

/** Redacted last_error for optional tooltips (no tokens or org ids). */
export function redactedProvisionErrorTooltip(lastError: string | null | undefined): string | undefined {
  if (!lastError?.trim()) return undefined;
  let text = redactProvisioningError(lastError);
  text = text.replace(/\b\d{5,}\b/g, "[redacted]");
  text = text.replace(/\b[A-Za-z0-9._:-]{16,}\b/g, "[redacted]");
  return text.slice(0, 320);
}

export function provisionStatusLabel(status: ProvisionStatus): string {
  switch (status) {
    case "ready":
      return "Ready";
    case "failed":
      return "Needs retry";
    case "partial":
      return "Needs retry";
    case "provisioning":
      return "Setting up business";
    case "pending":
    default:
      return "Setting up business";
  }
}

export function provisioningJobLabel(provider: ProvisioningProvider, status: ProvisioningJobStatus): string {
  const prefix =
    provider === "orgo" ? "Orgo" : provider === "treg" ? "Treg" : provider === "composio" ? "Composio" : provider;
  if (status === "succeeded" || status === "skipped") return `${prefix} ready`;
  if (status === "failed") return `${prefix} needs retry`;
  if (status === "running") return `${prefix} connecting`;
  return `${prefix} pending`;
}

/** Plain-English tooltip for the overall provision_status chip on a business card. */
export function provisionStatusTooltip(status: ProvisionStatus): string {
  switch (status) {
    case "ready":
      return "Your business finished setup. Orgo, Treg, and Composio jobs completed (or were skipped when not configured).";
    case "failed":
      return "One or more setup steps failed. Use Retry provisioning from the constructing page or workspace until this shows Ready.";
    case "partial":
      return "Some integrations finished but at least one step failed. Per-integration chips below show which need a retry.";
    case "provisioning":
      return "BizOS is still provisioning your business: Composio agent identity, Treg budget token, and Orgo remote workspace.";
    case "pending":
    default:
      return "Business setup is queued. Cron or your first visit will start Composio, Treg, and Orgo provisioning.";
  }
}

/** Plain-English tooltip for per-provider provisioning job chips. */
export function provisioningJobTooltip(provider: ProvisioningProvider, status: ProvisioningJobStatus): string {
  const what =
    provider === "orgo"
      ? "Orgo remote workspace where specialist agents run tools"
      : provider === "treg"
        ? "Treg API budget token for prospect research tools"
        : provider === "composio"
          ? "Composio tenant so you can connect Gmail and other apps"
          : "Integration setup";
  if (status === "succeeded") return `${what} is provisioned.`;
  if (status === "skipped") return `${what} was skipped (not configured in this environment).`;
  if (status === "failed") return `${what} failed. Retry provisioning to run this step again.`;
  if (status === "running") return `Working on ${what.toLowerCase()} now.`;
  return `Waiting to start ${what.toLowerCase()}.`;
}