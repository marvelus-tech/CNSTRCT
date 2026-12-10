"use client";

import { buildWorkspaceHeaderMeta, type WorkspaceHeaderMeta } from "@/components/workspace/workspace-utils";
import type { DeskPayload } from "@/lib/desk";

export function WorkspaceHeaderMeta({
  desk,
  onOpenLeads,
}: {
  desk: DeskPayload;
  onOpenLeads: () => void;
}) {
  const meta: WorkspaceHeaderMeta = buildWorkspaceHeaderMeta(desk);
  const parts: string[] = [];
  if (meta.city) parts.push(meta.city);
  if (meta.ready && meta.teamLabel) parts.push(meta.teamLabel);
  if (meta.ready && meta.connectionLabel) parts.push(meta.connectionLabel);
  if (meta.ready && meta.computerLabel) parts.push(meta.computerLabel);

  const hasRow = parts.length > 0 || meta.leadCount > 0;
  if (!hasRow) return null;

  return (
    <div className="workspace-header-meta mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted" data-testid="workspace-header-meta">
      {parts.map((part) => (
        <span key={part} className="min-w-0 truncate">
          {part}
        </span>
      ))}
      {parts.length > 0 && meta.leadCount > 0 ? <span aria-hidden>·</span> : null}
      {meta.leadCount > 0 ? (
        <button
          type="button"
          className="shrink-0 font-medium text-foreground underline-offset-2 hover:underline"
          onClick={onOpenLeads}
        >
          {meta.leadCount} lead{meta.leadCount === 1 ? "" : "s"}
        </button>
      ) : null}
    </div>
  );
}