"use client";

import { useSessionUser } from "@/lib/use-session-user";
import { cn } from "@/lib/utils";

export function AccountIdentityCard({
  email,
  emailLoading,
  className,
}: {
  email: string | null;
  emailLoading?: boolean;
  className?: string;
}) {
  const user = useSessionUser();
  const label = user?.label ?? "Guest";
  const initials = user?.initials ?? "?";
  const emailLine = emailLoading ? "Loading…" : email ?? "—";

  return (
    <div className={cn("flex items-start gap-3 rounded-none border border-border bg-card px-4 py-4", className)}>
      <span
        className="flex size-10 shrink-0 items-center justify-center bg-foreground/10 text-xs font-semibold uppercase tracking-wide text-foreground"
        aria-hidden
      >
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold tracking-tight text-foreground">{label}</p>
        <p className="mt-1 break-all text-sm text-muted">{emailLine}</p>
      </div>
    </div>
  );
}