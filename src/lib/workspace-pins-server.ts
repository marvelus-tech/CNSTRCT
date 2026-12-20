import type { Agent } from "@/lib/types";
import { readSandboxFile, sandboxFileMtimeMs } from "@/lib/agent/sandbox";
import { pinCatalogForTemplate } from "@/lib/workspace-pin-catalog";
import type { WorkspacePin } from "@/lib/workspace-pins-types";

const EXCERPT_LEN = 280;

function excerpt(text: string) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= EXCERPT_LEN) return flat;
  return `${flat.slice(0, EXCERPT_LEN - 1)}…`;
}

export async function listWorkspacePins(agents: Agent[], templateId: string): Promise<WorkspacePin[]> {
  const catalog = pinCatalogForTemplate(templateId);
  const pins: WorkspacePin[] = [];
  for (const entry of catalog) {
    const agent = agents.find((item) => item.role === entry.ownerRole);
    if (!agent) continue;
    try {
      const content = await readSandboxFile(agent.id, entry.rel);
      pins.push({
        path: entry.rel,
        title: entry.title,
        description: entry.description,
        role: entry.ownerRole,
        agentId: agent.id,
        agentName: agent.name,
        content,
        excerpt: excerpt(content),
        updatedAt: await sandboxFileMtimeMs(agent.id, entry.rel),
      });
    } catch {
      // File not written yet (pre-boot or partial seed).
    }
  }
  return pins;
}