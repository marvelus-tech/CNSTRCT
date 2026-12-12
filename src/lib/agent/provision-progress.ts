import type { ProvisionStatus, ProvisioningJobStatus, ProvisioningProvider } from "../types";
import {
  CUSTOMER_PROVISION_HEADLINE_READY,
  CUSTOMER_PROVISION_HEADLINE_SETTING_UP,
  CUSTOMER_STEP_LABELS,
} from "./customer-provisioning-copy";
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

/** Owner UI step labels — same as customer-provisioning-copy deck. */
export const STEP_LABELS: Record<ProvisioningProvider, string> = CUSTOMER_STEP_LABELS;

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
    if (status === "succeeded") return "Agent computers ready";
    return undefined;
  }
  if (status === "running") return "Agent computers usually take 2–5 minutes";
  if (status === "pending" || status === "failed") return "Linking agent computers";
  return undefined;
}

function failedStepNames(steps: ProvisionProgressStep[]): string {
  const failed = steps.filter((step) => step.state === "failed");
  if (failed.length === 0) return "setup";
  if (failed.length === 1) return failed[0]!.label;
  const labels = failed.map((step) => step.label);
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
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
      headline = CUSTOMER_PROVISION_HEADLINE_READY;
      break;
    case "partial":
    case "failed":
      headline = "Almost there";
      break;
    case "provisioning":
      headline = steps.some((step) => step.state === "done" || step.state === "skipped")
        ? "Almost ready"
        : CUSTOMER_PROVISION_HEADLINE_SETTING_UP;
      break;
    case "pending":
    default:
      headline = CUSTOMER_PROVISION_HEADLINE_SETTING_UP;
      break;
  }

  let detail: string;
  if (status === "ready") {
    detail = "Everything is connected. Open the Cmd center to work with your team.";
  } else if (status === "failed" || status === "partial") {
    const failedSteps = steps.filter((step) => step.state === "failed");
    const orgoFailed = failedSteps.find((step) => step.id === "orgo");
    if (orgoFailed?.subtitle?.includes("capacity")) {
      detail = orgoFailed.subtitle;
    } else if (failedSteps.length > 0) {
      detail = `We couldn't finish ${failedStepNames(steps)}. Try again.`;
    } else {
      detail = "Try again to finish background setup for this biz.";
    }
  } else if (orgoActive) {
    detail =
      "Agent computers are starting; this usually takes 2–5 minutes. You can open the Cmd center while this finishes.";
  } else {
    detail = "We're wiring team tools, prospecting, and agent computers.";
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