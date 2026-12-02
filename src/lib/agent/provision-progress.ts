import type { ProvisionStatus, ProvisioningJobStatus, ProvisioningProvider } from "../types";
import { customerProvisionError, redactedProvisionErrorTooltip } from "./provision-labels";

export type ProvisionStepState = "done" | "active" | "waiting" | "failed" | "skipped";

export type ProvisionProgressStep = {
  id: ProvisioningProvider;
  label: string;
  state: ProvisionStepState;
  /** Customer-safe one-liner when this step failed. */
  subtitle?: string;
  /** Redacted raw last_error for tooltips. */
  errorTooltip?: string;
};

export type ProvisionProgress = {
  headline: string;
  detail: string;
  steps: ProvisionProgressStep[];
  orgoSubstep?: string;
};

const UI_STEP_ORDER: ProvisioningProvider[] = ["composio", "treg", "orgo"];

const STEP_LABELS: Record<ProvisioningProvider, string> = {
  composio: "Composio",
  treg: "Treg",
  orgo: "Orgo workspace",
};

type JobInput = { provider: string; status: string; lastError?: string | null };

function terminalOk(status: ProvisioningJobStatus): boolean {
  return status === "succeeded" || status === "skipped";
}

function jobState(
  status: ProvisioningJobStatus,
  priorAllTerminal: boolean,
): ProvisionStepState {
  if (status === "succeeded") return "done";
  if (status === "skipped") return "skipped";
  if (status === "failed") return "failed";
  if (status === "running") return "active";
  if (status === "pending") return priorAllTerminal ? "active" : "waiting";
  return "waiting";
}

function orgoSubstepFor(status: ProvisioningJobStatus | undefined): string | undefined {
  if (!status || terminalOk(status)) {
    if (status === "succeeded") return "Remote workspace ready";
    return undefined;
  }
  if (status === "running") return "Starting remote workspace (usually 2–5 minutes)";
  if (status === "pending" || status === "failed") return "Linking Orgo workspace";
  return undefined;
}

export function mapProvisionProgress(
  provisionStatus: ProvisionStatus | string | undefined,
  jobs: JobInput[],
): ProvisionProgress {
  const byProvider = new Map(jobs.map((job) => [job.provider, job.status as ProvisioningJobStatus]));
  const steps: ProvisionProgressStep[] = [];
  let priorAllTerminal = true;

  const lastErrorByProvider = new Map(
    jobs.map((job) => [job.provider, job.lastError ?? null] as const),
  );

  for (const id of UI_STEP_ORDER) {
    const raw = byProvider.get(id);
    const status = (raw ?? "pending") as ProvisioningJobStatus;
    const state = jobState(status, priorAllTerminal);
    const lastError = lastErrorByProvider.get(id);
    const step: ProvisionProgressStep = { id, label: STEP_LABELS[id], state };
    if (state === "failed") {
      step.subtitle = customerProvisionError(id, lastError);
      const tooltip = redactedProvisionErrorTooltip(lastError);
      if (tooltip) step.errorTooltip = tooltip;
    }
    steps.push(step);
    priorAllTerminal = priorAllTerminal && terminalOk(status);
  }

  const orgoStatus = byProvider.get("orgo");
  const orgoActive =
    orgoStatus === "pending" || orgoStatus === "running" || orgoStatus === "failed";
  const orgoSubstep = orgoSubstepFor(orgoStatus);

  const status = (provisionStatus ?? "pending") as ProvisionStatus;
  let headline: string;
  switch (status) {
    case "ready":
      headline = "Your business is ready";
      break;
    case "partial":
      headline = "Almost there";
      break;
    case "failed":
      headline = "Needs retry";
      break;
    case "provisioning":
      headline = steps.some((step) => step.state === "done" || step.state === "skipped")
        ? "Almost ready"
        : "Setting up your business";
      break;
    case "pending":
    default:
      headline = "Setting up your business";
      break;
  }

  let detail: string;
  if (status === "ready") {
    detail = "Composio, Treg, and Orgo finished (or were skipped when not configured).";
  } else if (status === "failed" || status === "partial") {
    const failedSteps = steps.filter((step) => step.state === "failed");
    if (failedSteps.length > 0) {
      const first = failedSteps[0]!;
      const reason = first.subtitle ?? customerProvisionError(first.id, null);
      detail = `We couldn't finish ${first.label}. ${reason}`;
    } else {
      detail = "Try again to finish background setup for this business.";
    }
  } else if (orgoActive) {
    detail =
      "Your business is saved. Orgo is starting the remote workspace; this usually takes 2–5 minutes. You can open the command center while this finishes.";
  } else {
    detail = "Background setup is running for your business.";
  }

  return {
    headline,
    detail,
    steps,
    ...(orgoSubstep ? { orgoSubstep } : {}),
  };
}

export function orgoSpecialistToolsReady(jobs: JobInput[]): boolean {
  const orgo = jobs.find((job) => job.provider === "orgo");
  if (!orgo) return false;
  return orgo.status === "succeeded";
}