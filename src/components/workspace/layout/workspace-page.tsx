import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Max-width column and vertical rhythm for workspace ops panels. */
export function WorkspacePage({
  children,
  className,
  wide,
}: {
  children: ReactNode;
  className?: string;
  /** Slightly wider max width for dashboard-style layouts. */
  wide?: boolean;
}) {
  return (
    <div className={cn("workspace-page", wide && "workspace-page--wide", className)}>
      <div className="workspace-page__stack">{children}</div>
    </div>
  );
}