"use client";

import { useEffect } from "react";

import { mcpToolsForList } from "@/lib/mcp/catalog";

type ModelContextTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};

type ModelContextApi = {
  provideContext?: (ctx: { tools: ModelContextTool[] }) => void;
  registerTool?: (tool: ModelContextTool) => void;
  unregisterTool?: (name: string) => void;
};

function getModelContext(): ModelContextApi | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & { modelContext?: ModelContextApi };
  if (!nav.modelContext || typeof nav.modelContext !== "object") return null;
  return nav.modelContext;
}

async function callMcpTool(name: string, args: Record<string, unknown>) {
  const response = await fetch("/api/mcp", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: `webmcp-${name}-${Date.now()}`,
      method: "tools/call",
      params: { name, arguments: args },
    }),
  });
  const payload = (await response.json()) as {
    result?: { content?: { type: string; text: string }[]; structuredContent?: unknown; isError?: boolean };
    error?: { message?: string };
  };
  if (payload.error) {
    throw new Error(payload.error.message ?? "MCP call failed.");
  }
  const result = payload.result;
  if (result?.structuredContent !== undefined) return result.structuredContent;
  const text = result?.content?.find((c) => c.type === "text")?.text;
  if (text) {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }
  return result ?? null;
}

/** Registers BizOS v1 tools with navigator.modelContext when the browser supports WebMCP. */
export function WebMcpProvider() {
  useEffect(() => {
    const api = getModelContext();
    if (!api?.provideContext) return;

    const catalog = mcpToolsForList();
    const tools: ModelContextTool[] = catalog.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      execute: async (input) => callMcpTool(tool.name, input ?? {}),
    }));

    try {
      api.provideContext({ tools });
    } catch {
      // Unsupported or policy-blocked — ignore.
    }

    return () => {
      if (api.unregisterTool) {
        for (const tool of catalog) {
          try {
            api.unregisterTool?.(tool.name);
          } catch {
            // ignore
          }
        }
      }
    };
  }, []);

  return null;
}