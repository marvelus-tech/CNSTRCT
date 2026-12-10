import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** In-panel empty state (not the full-screen WorkspaceEmpty gate). */
export function WorkspaceEmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("workspace-empty-state", className)} role="status">
      <p className="workspace-empty-state__title">{title}</p>
      <p className="workspace-empty-state__body">{body}</p>
      {action ? <div className="workspace-empty-state__cta">{action}</div> : null}
    </div>
  );
}