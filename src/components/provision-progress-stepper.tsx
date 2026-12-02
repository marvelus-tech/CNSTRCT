import type { ProvisionProgress, ProvisionProgressStep } from "@/lib/agent/provision-progress";
import { cn } from "@/lib/utils";

function dotClass(state: ProvisionProgressStep["state"]): string {
  switch (state) {
    case "done":
      return "bg-emerald-500";
    case "failed":
      return "bg-red-500";
    case "skipped":
      return "bg-muted-foreground/50";
    case "active":
      return "bg-amber-500 motion-safe:animate-pulse motion-reduce:animate-none";
    case "waiting":
    default:
      return "bg-border";
  }
}

function stepAriaInvalid(state: ProvisionProgressStep["state"]): boolean | undefined {
  return state === "failed" ? true : undefined;
}

export function ProvisionProgressStepper({
  progress,
  compact = false,
  className,
}: {
  progress: ProvisionProgress;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("text-left", className)} role="status" aria-label="Background setup progress">
      {!compact ? (
        <p className="hud-readout text-[11px] uppercase tracking-[0.2em] text-muted">Background setup</p>
      ) : null}
      <ul className={cn("space-y-0", compact ? "mt-0" : "mt-3")}>
        {progress.steps.map((step, index) => (
          <li
            key={step.id}
            className={cn(
              "flex items-start gap-2 border-border",
              index > 0 && "border-t border-border/60 pt-2 mt-2",
            )}
            aria-invalid={stepAriaInvalid(step.state)}
            title={step.state === "failed" ? step.errorTooltip : undefined}
          >
            <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", dotClass(step.state))} aria-hidden />
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "text-sm",
                  step.state === "failed" ? "text-danger" : step.state === "active" ? "text-foreground" : "text-muted",
                )}
              >
                {step.label}
                {step.state === "failed" && step.subtitle ? (
                  <span className="mt-0.5 block text-xs font-normal text-danger">{step.subtitle}</span>
                ) : null}
                {step.id === "orgo" && progress.orgoSubstep && step.state !== "done" && step.state !== "skipped" ? (
                  <span className="mt-0.5 block text-xs font-normal text-muted">{progress.orgoSubstep}</span>
                ) : null}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {progress.detail ? (
        <p className={cn("text-xs leading-5 text-muted", compact ? "mt-2" : "mt-3")}>{progress.detail}</p>
      ) : null}
    </div>
  );
}