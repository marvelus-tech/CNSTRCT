import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function WorkspaceSectionHeader({
  title,
  subtitle,
  count,
  summary,
  icon,
  className,
  id,
}: {
  title: string;
  subtitle?: string;
  count?: number;
  /** Right-aligned muted line, e.g. "$12 spent · $40 open". */
  summary?: string;
  icon?: ReactNode;
  className?: string;
  id?: string;
}) {
  const titleId = id ?? (subtitle ? `${title.replace(/\s+/g, "-").toLowerCase()}-heading` : undefined);

  return (
    <header className={cn("workspace-section-header", className)}>
      <div className="workspace-section-header__lead">
        {icon ? <div className="workspace-section-header__icon">{icon}</div> : null}
        <div className="min-w-0">
          <h2 className="workspace-section-title" id={titleId}>
            {title}
            {count !== undefined ? (
              <span className="workspace-section-header__count"> · {count}</span>
            ) : null}
          </h2>
          {subtitle ? <p className="workspace-section-header__meta">{subtitle}</p> : null}
        </div>
      </div>
      {summary ? <p className="workspace-section-header__summary">{summary}</p> : null}
    </header>
  );
}