import type { ProvisionStatus, ProvisioningJobStatus, ProvisioningProvider } from "../types";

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