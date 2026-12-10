"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { DeskPayload } from "@/lib/desk";
import { WorkspaceBusinessIdentity } from "@/components/workspace/workspace-business-identity";
import { WorkspaceIconRail } from "@/components/workspace/workspace-icon-rail";
import type { WorkspaceOpsTab } from "@/components/workspace/workspace-tabs";

export type BusinessWorkspaceHeaderProps = {
  businessName: string;
  siteHref: string;
  desk: DeskPayload;
  activeTab: WorkspaceOpsTab;
  onTabChange: (tab: WorkspaceOpsTab) => void;
};

/** Two-row workspace header: Cmd center wayfinding, then business identity with ops toggles. */
export function BusinessWorkspaceHeader({
  businessName,
  siteHref,
  desk,
  activeTab,
  onTabChange,
}: BusinessWorkspaceHeaderProps) {
  return (
    <nav className="shrink-0 space-y-3" aria-label="Business workspace">
      <div className="workspace-header-wayfind">
        <Link
          href="/command-center"
          className="workspace-header-wayfind__link inline-flex min-w-0 items-center gap-1.5 text-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label="Back to Cmd center"
        >
          <ArrowLeft className="size-4 shrink-0" aria-hidden />
          <span>Cmd center</span>
        </Link>
      </div>

      <div className="workspace-header-identity-row flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <WorkspaceBusinessIdentity businessName={businessName} siteHref={siteHref} className="min-w-0 shrink" />
        <div className="flex w-full min-w-0 shrink-0 justify-start sm:w-auto sm:justify-end">
          <WorkspaceIconRail activeTab={activeTab} onChange={onTabChange} desk={desk} />
        </div>
      </div>
    </nav>
  );
}