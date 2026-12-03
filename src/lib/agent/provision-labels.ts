import type { ProvisionStatus, ProvisioningJobStatus, ProvisioningProvider } from "../types";
import {
  CUSTOMER_STEP_LABELS,
  customerStepLabel,
  stripVendorNamesFromCustomerCopy,
} from "./customer-provisioning-copy";
import { redactProvisioningError } from "./redact";

function matchesOrgIdMisconfig(raw: string): boolean {
  const lower = raw.toLowerCase();
  if (/org id must be numeric|not org slug|must be integer/i.test(raw)) return true;
  if (/org[_\s-]?id/i.test(lower) && /integer|numeric|digit|number|not a number/i.test(lower)) return true;
  if (lower.includes("422") && /org/.test(lower) && /integer|number|numeric/.test(lower)) return true;
  return false;
}

/** Owner-facing copy from a provisioning job last_error — never echoes secrets or vendor names. */
export function customerProvisionError(
  provider: ProvisioningProvider | string,
  lastError: string | null | undefined,
): string {
  const raw = (lastError ?? "").trim();
  const stepName = customerStepLabel(provider);

  if (!raw) {
    return `Something went wrong on the ${stepName} step. Try again.`;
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
  if (
    provider === "orgo" ||
    /\borgo\b/i.test(raw) ||
    /free includes 1 computer|fleet_capacity|fleet capacity|hourly_busy|region_unavailable/i.test(lower)
  ) {
    if (
      /free includes 1 computer|1 computer|computer limit|fleet_capacity|fleet capacity|quota|at capacity|hourly_busy/i.test(
        lower,
      )
    ) {
      return "We're at capacity for agent computers. Our team is expanding capacity. Try again later.";
    }
  }

  return `Something went wrong on the ${stepName} step. Try again.`;
}

/** Redacted last_error for optional tooltips (no tokens, org ids, or vendor product names). */
export function redactedProvisionErrorTooltip(lastError: string | null | undefined): string | undefined {
  if (!lastError?.trim()) return undefined;
  let text = redactProvisioningError(lastError);
  text = text.replace(/\b\d{5,}\b/g, "[redacted]");
  text = text.replace(/\b[A-Za-z0-9._:-]{16,}\b/g, "[redacted]");
  text = stripVendorNamesFromCustomerCopy(text);
  return text.slice(0, 320);
}

export function provisionStatusLabel(status: ProvisionStatus): string {
  switch (status) {
    case "ready":
      return "Ready";
    case "failed":
    case "partial":
      return "Setup incomplete";
    case "provisioning":
    case "pending":
    default:
      return "Setting up business";
  }
}

export function provisioningJobLabel(provider: ProvisioningProvider, status: ProvisioningJobStatus): string {
  const prefix = customerStepLabel(provider);
  if (status === "succeeded" || status === "skipped") return `${prefix} ready`;
  if (status === "failed") return `${prefix} needs attention`;
  if (status === "running") return `${prefix} connecting`;
  return `${prefix} pending`;
}

/** Plain-English tooltip for the overall provision_status chip on a business card. */
export function provisionStatusTooltip(status: ProvisionStatus): string {
  switch (status) {
    case "ready":
      return "Your business finished setup. Team tools, prospecting, and agent computers are connected (or were skipped when not configured).";
    case "failed":
      return "One or more setup steps failed. Use Try again from the card or constructing page until this shows Ready.";
    case "partial":
      return "Some steps finished but at least one failed. The setup stepper shows which capability needs attention.";
    case "provisioning":
      return "We're still setting up your business: team tools, prospecting, and agent computers.";
    case "pending":
    default:
      return "Business setup is queued. Your first visit or background jobs will start team tools, prospecting, and agent computers.";
  }
}

/** Plain-English tooltip for per-provider provisioning job chips (ready-state footnotes only). */
export function provisioningJobTooltip(provider: ProvisioningProvider, status: ProvisioningJobStatus): string {
  const what =
    provider === "orgo"
      ? "Agent computers where specialist agents run tools"
      : provider === "treg"
        ? "Prospecting tools for research and lead workflows"
        : provider === "composio"
          ? "Team tools so you can connect Gmail and other apps"
          : "Integration setup";
  if (status === "succeeded") return `${what} is ready.`;
  if (status === "skipped") return `${what} was skipped (not configured in this environment).`;
  if (status === "failed") return `${what} failed. Use Try again to run this step again.`;
  if (status === "running") return `Working on ${what.toLowerCase()} now.`;
  return `Waiting to start ${what.toLowerCase()}.`;
}

/** Re-export for tests and legacy imports — prefer customer-provisioning-copy in UI. */
export { CUSTOMER_STEP_LABELS, customerStepLabel };