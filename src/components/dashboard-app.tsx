"use client";

import { WorkspaceShell } from "@/components/workspace/workspace-shell";

export function DashboardApp({ businessId }: { businessId: string }) {
  return <WorkspaceShell businessId={businessId} />;
}