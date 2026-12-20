import { getActionPolicy } from "../store";
import { isPlatformTool, isResearchTool, platformPolicyTitle, researchPolicyDecision } from "./platform-tools";

/**
 * Adapted from grokbot-clone server/src/agent/tools.ts policyFor (MIT).
 * There, the bot's own computer and shell run freely, and outbound
 * Composio writes pause for an approval card. CNSTRCT asks before those
 * writes and before computer or shell tools, because a Composio approval
 * does not cover a command on the machine.
 */

export type Decision = "allow" | "ask" | "block";

/** External or irreversible side effects only; workspace reads/writes run by default. */
const GATED = new Set(["send_outreach", "send_match", "spend", "shell"]);

function gatedTool(toolName: string) {
  return GATED.has(toolName) || isPlatformTool(toolName);
}

const TITLES: Record<string, string> = {
  web_search: "search the web",
  send_outreach: "send a partnership email",
  send_match: "send a match introduction",
  spend: "spend money",
  shell: "run a command",
  write_file: "save a file",
  read_file: "read a file",
  list_files: "list files",
  screenshot: "look at the screen",
  list_leads: "read leads",
  update_lead_pipeline: "update lead pipeline",
  delegate: "delegate a task",
};

export function toolTitle(name: string) {
  if (isPlatformTool(name)) return platformPolicyTitle(name);
  return TITLES[name] ?? name.replaceAll("_", " ");
}

export async function policyFor(
  _userId: string,
  toolName: string,
  scope?: { businessId?: string; agentId?: string; args?: Record<string, unknown> },
): Promise<{ decision: Decision; key: string; title: string }> {
  const title = toolTitle(toolName);
  if (!gatedTool(toolName)) return { decision: "allow", key: toolName, title };
  const mode =
    scope?.businessId && scope?.agentId
      ? await getActionPolicy(scope.businessId, scope.agentId, toolName)
      : null;
  if (mode === "blocked") return { decision: "block", key: toolName, title };
  if (mode === "always_allow") return { decision: "allow", key: toolName, title };
  if (isResearchTool(toolName)) {
    return { decision: researchPolicyDecision(toolName, scope?.args), key: toolName, title };
  }
  return { decision: "ask", key: toolName, title };
}

export function describeArgs(args: Record<string, unknown>) {
  return Object.entries(args)
    .filter(([, value]) => typeof value !== "object" || value === null)
    .slice(0, 8)
    .map(([key, value]) => `${key}: ${String(value).slice(0, 800)}`)
    .join("\n")
    .slice(0, 2000);
}
