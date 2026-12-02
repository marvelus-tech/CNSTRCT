import {
  provisionStatusTooltip,
  provisioningJobTooltip,
} from "@/lib/agent/provision-labels";
import type { ProvisionProgress } from "@/lib/agent/provision-progress";
import type { ProvisionStatus, ProvisioningJobStatus, ProvisioningProvider } from "@/lib/types";
import { ProvisionProgressStepper } from "@/components/provision-progress-stepper";
import { cn } from "@/lib/utils";
type BadgeBusiness = {
  provisionLabel?: string;
  provisionStatus?: string;
  provisionJobs?: { provider: string; status: string; label: string }[];
  progress?: ProvisionProgress;
};

const pillBase =
  "inline-flex cursor-default items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium text-muted";

function dotClassForProvisionStatus(status: ProvisionStatus | undefined): string {
  switch (status) {
    case "ready":
      return "bg-emerald-500";
    case "failed":
    case "partial":
      return "bg-red-500";
    case "provisioning":
    case "pending":
    default:
      return "bg-amber-500 motion-safe:animate-pulse motion-reduce:animate-none";
  }
}

function dotClassForJobStatus(status: ProvisioningJobStatus): string {
  switch (status) {
    case "succeeded":
      return "bg-emerald-500";
    case "failed":
      return "bg-red-500";
    case "skipped":
      return "bg-muted-foreground/40";
    case "running":
      return "bg-amber-500 motion-safe:animate-pulse motion-reduce:animate-none";
    case "pending":
    default:
      return "bg-amber-500";
  }
}

function providerShortName(provider: string): string {
  if (provider === "orgo") return "Orgo";
  if (provider === "treg") return "Treg";
  if (provider === "composio") return "Composio";
  return provider;
}

function StatusDot({ className }: { className: string }) {
  return <span className={cn("size-1.5 shrink-0 rounded-full", className)} aria-hidden />;
}

function uniqueProvisionJobs(jobs: BadgeBusiness["provisionJobs"]): NonNullable<BadgeBusiness["provisionJobs"]> {
  const list = jobs ?? [];
  const byProvider = new Map<string, (typeof list)[number]>();
  for (const job of list) {
    if (!byProvider.has(job.provider)) byProvider.set(job.provider, job);
  }
  return [...byProvider.values()];
}

export function ProvisionStatusBadges({ business }: { business: BadgeBusiness }) {
  const jobs = uniqueProvisionJobs(business.provisionJobs);
  if (!business.provisionLabel && jobs.length === 0) return null;

  const status = business.provisionStatus as ProvisionStatus | undefined;
  const overallFailed = status === "failed" || status === "partial";
  const showProgressStepper = status !== "ready" && Boolean(business.progress);
  // Stepper lists Composio → Treg → Orgo; per-provider chips duplicate that row when setup is in flight.
  const showJobChips = jobs.length > 0 && !showProgressStepper;

  return (
    <div className="mt-3 flex flex-col gap-3" role="status" aria-label="Business provisioning status">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      {business.provisionLabel ? (
        <span
          title={status ? provisionStatusTooltip(status) : business.provisionLabel}
          className={cn(pillBase, overallFailed && "bg-danger/5")}
        >
          <StatusDot className={dotClassForProvisionStatus(status)} />
          {business.provisionLabel}
        </span>
      ) : null}
      {showJobChips ? (
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          {jobs.map((job) => {
            const provider = job.provider as ProvisioningProvider;
            const jobStatus = job.status as ProvisioningJobStatus;
            return (
              <span
                key={job.provider}
                title={provisioningJobTooltip(provider, jobStatus)}
                className={pillBase}
              >
                <StatusDot className={dotClassForJobStatus(jobStatus)} />
                {providerShortName(job.provider)}
              </span>
            );
          })}
        </span>
      ) : null}
      </div>
      {showProgressStepper && business.progress ? (
        <ProvisionProgressStepper progress={business.progress} compact className="rounded-none border border-border/60 bg-card/40 p-3" />
      ) : null}
    </div>
  );
}