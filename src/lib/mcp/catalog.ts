/** BizOS WebMCP / HTTP MCP v1 tool catalog (read-only + safe actions only). */

export const MCP_SERVER_NAME = "bizos";
export const MCP_SERVER_VERSION = "1.0.0";
export const MCP_PROTOCOL_VERSION = "2024-11-05";

export type McpToolDefinition = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  /** When false, tool is documented but not exposed on tools/list (defense in depth). */
  enabled: boolean;
};

const objectSchema = (
  properties: Record<string, unknown>,
  required: string[] = [],
): Record<string, unknown> => ({
  type: "object",
  properties,
  additionalProperties: false,
  ...(required.length > 0 ? { required } : {}),
});

export const MCP_V1_TOOLS: McpToolDefinition[] = [
  {
    name: "list_templates",
    title: "List business templates",
    description: "List BizOS niche templates and whether each path is live for construction.",
    inputSchema: objectSchema({}),
    enabled: true,
  },
  {
    name: "get_session",
    title: "Current session",
    description: "Return the signed-in owner, beta allowlist status, and auth mode.",
    inputSchema: objectSchema({}),
    enabled: true,
  },
  {
    name: "triage_preview",
    title: "Triage opportunity preview",
    description: "Preview ranked live paths from the owner's triage profile (beta and profile required).",
    inputSchema: objectSchema({}),
    enabled: true,
  },
  {
    name: "list_businesses",
    title: "List businesses",
    description: "List businesses owned by the signed-in user with provision summaries.",
    inputSchema: objectSchema({}),
    enabled: true,
  },
  {
    name: "get_business_status",
    title: "Business provision status",
    description: "Provisioning and readiness summary for one business.",
    inputSchema: objectSchema({ businessId: { type: "string", description: "Business id" } }, ["businessId"]),
    enabled: true,
  },
  {
    name: "get_business_team",
    title: "Business team",
    description: "Agents, routines metadata, and tasks for a business workspace.",
    inputSchema: objectSchema({ businessId: { type: "string", description: "Business id" } }, ["businessId"]),
    enabled: true,
  },
  {
    name: "get_audit_log",
    title: "Business audit log",
    description: "Recent audit and activity entries for a business.",
    inputSchema: objectSchema({ businessId: { type: "string", description: "Business id" } }, ["businessId"]),
    enabled: true,
  },
  {
    name: "get_billing_status",
    title: "Billing and credits",
    description: "Plan, business limits, and token meter for the signed-in owner (read-only).",
    inputSchema: objectSchema({}),
    enabled: true,
  },
  {
    name: "create_business",
    title: "Create business",
    description:
      "Start a new business from a live template after triage. Respects beta allowlist, billing, and template fit.",
    inputSchema: objectSchema(
      {
        templateId: { type: "string", description: "Live template id" },
        scheduleTimezone: { type: "string", description: "IANA time zone for routines" },
        idempotencyKey: { type: "string", description: "Optional idempotency key" },
      },
      ["templateId"],
    ),
    enabled: true,
  },
  {
    name: "message_bizzie",
    title: "Message Bizzie",
    description: "Send a chat message to the orchestrator (Bizzie) for a business.",
    inputSchema: objectSchema(
      {
        businessId: { type: "string", description: "Business id" },
        text: { type: "string", description: "Owner message text" },
      },
      ["businessId", "text"],
    ),
    enabled: true,
  },
  {
    name: "queue_routine",
    title: "Queue routine",
    description: "Queue an agent routine to run now (same path as Cmd center queue).",
    inputSchema: objectSchema(
      {
        businessId: { type: "string", description: "Business id" },
        routineId: { type: "string", description: "Routine id" },
      },
      ["businessId", "routineId"],
    ),
    enabled: true,
  },
  {
    name: "retry_setup",
    title: "Retry business setup",
    description: "Retry failed or partial provisioning jobs for a business.",
    inputSchema: objectSchema(
      {
        businessId: { type: "string", description: "Business id" },
        resetAttempts: {
          type: "boolean",
          description: "Reset job attempt counters (default true)",
        },
      },
      ["businessId"],
    ),
    enabled: true,
  },
];

export const MCP_TOOL_NAMES = new Set(MCP_V1_TOOLS.filter((t) => t.enabled).map((t) => t.name));

export function mcpToolsForList() {
  return MCP_V1_TOOLS.filter((t) => t.enabled).map(({ name, title, description, inputSchema }) => ({
    name,
    title,
    description,
    inputSchema,
  }));
}

export function mcpDiscoveryManifest(siteOrigin: string) {
  const endpoint = `${siteOrigin.replace(/\/$/, "")}/api/mcp`;
  return {
    schema_version: "1.0",
    name: MCP_SERVER_NAME,
    title: "BizOS",
    version: MCP_SERVER_VERSION,
    description:
      "BizOS Cmd center tools for owners and in-browser agents. Session cookie auth; human approval still required for outbound sends.",
    protocol_version: MCP_PROTOCOL_VERSION,
    transport: {
      type: "http",
      method: "POST",
      endpoint: "/api/mcp",
      url: endpoint,
    },
    authentication: {
      type: "session_cookie",
      cookie: "cnstrct_sid",
      note: "Sign in on the site (magic link or local demo). Agent calls must include credentials.",
    },
    capabilities: {
      tools: { listChanged: false },
    },
    tools: mcpToolsForList(),
  };
}