"use client";

import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export const DOT_MATRIX_ACTION_HEIGHT_CLASS = "h-11";

/**
 * Back control: HUD tabular type (triage “3 of 7” readout) + Lucide chevron.
 */
export function DottedArrowBack({
  className,
  label = "Back",
  showLabel = true,
  ...props
}: React.ComponentProps<"button"> & {
  label?: string;
  showLabel?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        DOT_MATRIX_ACTION_HEIGHT_CLASS,
        "hud-readout group inline-flex items-center gap-2.5 border-0 bg-transparent px-3 shadow-none sm:gap-3 sm:px-6",
        "text-muted transition-colors hover:text-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-30",
        className,
      )}
      {...props}
    >
      <ChevronLeft
        className="h-5 w-5 shrink-0 text-foreground/70 transition-[transform,color] duration-200 group-hover:-translate-x-0.5 group-hover:text-foreground"
        strokeWidth={1.5}
        aria-hidden
      />
      {showLabel ? <span>{label}</span> : null}
    </button>
  );
}