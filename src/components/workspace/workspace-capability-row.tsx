"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  capabilityPrimaryCta,
  capabilityStateLabel,
  capabilityStatePillClass,
  type CapabilityRowState,
} from "./workspace-connections-catalog";

export function WorkspaceCapabilityRow({
  kicker,
  title,
  summary,
  state,
  icon: Icon,
  busy,
  onPrimaryAction,
}: {
  kicker: string;
  title: string;
  summary: string;
  state: CapabilityRowState;
  icon: React.ComponentType<{ className?: string }>;
  busy?: boolean;
  onPrimaryAction?: () => void;
}) {
  const cta = capabilityPrimaryCta(state);
  return (
    <li className="workspace-capability-row flex flex-col gap-3 border border-border bg-background p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 gap-3">
        <div className="workspace-capability-row__icon flex shrink-0 items-center justify-center" aria-hidden>
          <Icon className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="hud-readout text-muted">{kicker}</p>
          <p className="mt-0.5 text-sm font-medium text-foreground">{title}</p>
          <p className="mt-1 text-xs text-muted">{summary}</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        <span className={cn(capabilityStatePillClass(state), "text-[0.625rem]")}>
          {capabilityStateLabel(state)}
        </span>
        {cta && onPrimaryAction ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-none"
            disabled={busy || !cta.enabled}
            onClick={onPrimaryAction}
          >
            {cta.label}
          </Button>
        ) : null}
      </div>
    </li>
  );
}