import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export function WorkspaceSoftCard({
  children,
  className,
  padded = true,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Default inner padding for ops panels. */
  padded?: boolean;
}) {
  return (
    <div className={cn("workspace-soft-card", padded && "workspace-soft-card--pad", className)} {...props}>
      {children}
    </div>
  );
}