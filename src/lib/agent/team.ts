import type { Agent, AgentRole } from "../types";

export type DelegateSpecialistRole = Extract<AgentRole, "scout" | "matcher">;

function normalizeToken(value: string) {
  return value.trim().toLowerCase();
}

/** Lowercase slug for forgiving title/name matches (e.g. "Clip scout" → "clip-scout"). */
export function slugifyDelegateToken(value: string) {
  return normalizeToken(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function specialists(agents: Agent[]) {
  return agents.filter((agent) => agent.role === "scout" || agent.role === "matcher");
}

export type ResolveDelegateRoleResult =
  | { ok: true; role: DelegateSpecialistRole }
  | { ok: false; error: string };

/**
 * Resolve a delegate target to a canonical specialist role for this business.
 * Order: exact role key → case-insensitive role key → display title → first name → slug.
 */
export function resolveDelegateRole(agents: Agent[], raw: string): ResolveDelegateRoleResult {
  const input = String(raw ?? "").trim();
  if (!input) {
    return { ok: false, error: "Delegation needs a role." };
  }

  const team = specialists(agents);
  if (team.length !== 2) {
    return { ok: false, error: "This workspace does not have two specialists to delegate to." };
  }

  const exactRole = team.find((agent) => agent.role === input);
  if (exactRole) {
    return { ok: true, role: exactRole.role as DelegateSpecialistRole };
  }

  const token = normalizeToken(input);
  const slugInput = slugifyDelegateToken(input);

  const matchUnique = (
    matches: Agent[],
    ambiguousMessage: string,
  ): ResolveDelegateRoleResult | null => {
    if (matches.length === 1) {
      return { ok: true, role: matches[0]!.role as DelegateSpecialistRole };
    }
    if (matches.length > 1) {
      return { ok: false, error: ambiguousMessage };
    }
    return null;
  };

  let resolved = matchUnique(
    team.filter((agent) => normalizeToken(agent.role) === token),
    "That role matches more than one specialist. Use scout or matcher.",
  );
  if (resolved) return resolved;

  resolved = matchUnique(
    team.filter((agent) => normalizeToken(agent.title) === token),
    "That title matches more than one specialist. Use scout or matcher.",
  );
  if (resolved) return resolved;

  resolved = matchUnique(
    team.filter((agent) => normalizeToken(agent.name) === token),
    "That name matches more than one specialist. Use scout or matcher.",
  );
  if (resolved) return resolved;

  resolved = matchUnique(
    team.filter(
      (agent) =>
        slugifyDelegateToken(agent.title) === slugInput || slugifyDelegateToken(agent.name) === slugInput,
    ),
    "That label matches more than one specialist. Use scout or matcher.",
  );
  if (resolved) return resolved;

  const roster = team.map((agent) => `${agent.role} (${agent.name})`).join(", ");
  return {
    ok: false,
    error: `Unknown delegate target "${input}". Use one of: ${roster}.`,
  };
}

/** Customer-facing delegate tool description listing exact role keys for the live team. */
export function delegateToolDescription(agents: Agent[]): string {
  const team = specialists(agents);
  if (team.length !== 2) {
    return 'Hand a task to scout or matcher. Set role to exactly "scout" or "matcher". You cannot send or use their computer yourself.';
  }
  const roster = team
    .map((agent) => `"${agent.role}" (${agent.name}, ${agent.title})`)
    .join(" or ");
  return `Hand a task to a specialist on this team. Set role to exactly ${roster}. Always prefer the scout/matcher keys on the first try. You cannot send or use their computer yourself.`;
}

/** Extra orchestrator instruction line so live prompts match the delegate tool schema. */
export function delegateRolePromptLine(agents: Agent[]): string {
  const team = specialists(agents);
  if (team.length !== 2) {
    return 'When you delegate, set the role argument to exactly "scout" or "matcher".';
  }
  const roster = team.map((agent) => `"${agent.role}" for ${agent.name}`).join("; ");
  return `When you delegate, set the role argument to exactly ${roster}. Do not pass display titles or nicknames unless you must retry after a tool error.`;
}