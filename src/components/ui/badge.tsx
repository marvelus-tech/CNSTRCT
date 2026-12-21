import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, tone = "neutral", ...props }: ComponentProps<"span"> & { tone?: "neutral" | "live" | "soon" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium tracking-wide",
        tone === "live" && "border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--accent-live)_12%,white)] text-[var(--accent-live)]",
        tone === "soon" && "border border-[var(--surface-border)] bg-well text-muted",
        tone === "neutral" && "border border-[var(--surface-border)] bg-well text-foreground",
        className,
      )}
      {...props}
    />
  );
}
