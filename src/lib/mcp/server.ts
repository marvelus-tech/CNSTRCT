import type { User } from "@/lib/types";
import { MCP_PROTOCOL_VERSION, MCP_SERVER_NAME, MCP_SERVER_VERSION, mcpToolsForList } from "./catalog";
import { assertAllowedToolName, executeMcpTool } from "./handlers";

type JsonRpcId = string | number | null;

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: JsonRpcId;
  method?: string;
  params?: unknown;
};

export type McpDispatchResult = {
  status: number;
  body: Record<string, unknown>;
};

const JSONRPC_VERSION = "2.0";

function rpcResult(id: JsonRpcId, result: unknown): McpDispatchResult {
  return { status: 200, body: { jsonrpc: JSONRPC_VERSION, id, result } };
}

function rpcError(
  id: JsonRpcId,
  code: number,
  message: string,
  data?: unknown,
  httpStatus = 200,
): McpDispatchResult {
  return {
    status: httpStatus,
    body: {
      jsonrpc: JSONRPC_VERSION,
      id,
      error: { code, message, ...(data !== undefined ? { data } : {}) },
    },
  };
}

function unauthorizedRpc(id: JsonRpcId): McpDispatchResult {
  return rpcError(id, -32001, "Sign in first.", { reason: "auth_required" }, 401);
}

function parseBody(raw: unknown): JsonRpcRequest | null {
  if (!raw || typeof raw !== "object") return null;
  return raw as JsonRpcRequest;
}

export async function dispatchMcpRequest(
  user: User | null,
  rawBody: unknown,
): Promise<McpDispatchResult> {
  const req = parseBody(rawBody);
  if (!req || req.jsonrpc !== JSONRPC_VERSION || !req.method) {
    return rpcError(null, -32600, "Invalid Request", undefined, 400);
  }

  const id = req.id ?? null;

  if (!user) {
    return unauthorizedRpc(id);
  }

  switch (req.method) {
    case "initialize": {
      const params = (req.params ?? {}) as { protocolVersion?: string; clientInfo?: unknown };
      return rpcResult(id, {
        protocolVersion: params.protocolVersion ?? MCP_PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: MCP_SERVER_NAME, version: MCP_SERVER_VERSION },
      });
    }

    case "tools/list":
      return rpcResult(id, { tools: mcpToolsForList() });

    case "tools/call": {
      const params = (req.params ?? {}) as { name?: string; arguments?: Record<string, unknown> };
      const name = params.name?.trim() ?? "";
      if (!name) return rpcError(id, -32602, "Invalid params: name required.");

      try {
        assertAllowedToolName(name);
      } catch {
        return rpcError(id, -32602, `Tool not available: ${name}`, { code: "tool_not_allowed" });
      }

      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
      const toolResult = await executeMcpTool(user, name, args);
      if (toolResult.isError) {
        return rpcResult(id, toolResult);
      }
      return rpcResult(id, toolResult);
    }

    default:
      return rpcError(id, -32601, `Method not found: ${req.method}`);
  }
}

/** Non-JSON-RPC GET helper for discovery clients. */
export function mcpGetInfo(): McpDispatchResult {
  return {
    status: 200,
    body: {
      name: MCP_SERVER_NAME,
      version: MCP_SERVER_VERSION,
      protocol: MCP_PROTOCOL_VERSION,
      methods: ["initialize", "tools/list", "tools/call"],
      discovery: "/.well-known/mcp.json",
    },
  };
}