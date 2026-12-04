import type { PinOwnerRole } from "@/lib/workspace-pin-catalog";

export type WorkspacePin = {
  path: string;
  title: string;
  description: string;
  role: PinOwnerRole;
  agentId: string;
  agentName: string;
  content: string;
  excerpt: string;
  updatedAt: number | null;
};