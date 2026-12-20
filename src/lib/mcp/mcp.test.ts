import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-mcp-"));

test("discovery manifest lists v1 tools and endpoint", async () => {
  const { GET } = await import("../../app/.well-known/mcp.json/route");
  const res = await GET();
  assert.equal(res.status, 200);
  const json = (await res.json()) as {
    transport: { endpoint: string; url: string };
    authentication: { cookie: string };
    tools: { name: string }[];
  };
  assert.equal(json.transport.endpoint, "/api/mcp");
  assert.ok(json.transport.url.endsWith("/api/mcp"));
  assert.equal(json.authentication.cookie, "cnstrct_sid");
  const names = new Set(json.tools.map((t) => t.name));
  assert.ok(names.has("list_templates"));
  assert.ok(names.has("get_session"));
  assert.ok(names.has("create_business"));
  assert.equal(names.has("approve_outreach"), false);
});

test("dispatchMcpRequest rejects unauthenticated calls", async () => {
  const { dispatchMcpRequest } = await import("./server");
  const res = await dispatchMcpRequest(null, {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {},
  });
  assert.equal(res.status, 401);
  const err = res.body.error as { message: string };
  assert.match(err.message, /Sign in/i);
});

test("dispatchMcpRequest initialize, tools/list, and tools/call", async () => {
  const { upsertUserForAuth } = await import("../store");
  const { dispatchMcpRequest } = await import("./server");

  const user = await upsertUserForAuth({
    email: `mcp-${Date.now()}@example.com`,
    name: "MCP Owner",
    authSubject: null,
  });

  const init = await dispatchMcpRequest(user, {
    jsonrpc: "2.0",
    id: "init",
    method: "initialize",
    params: { protocolVersion: "2024-11-05" },
  });
  assert.equal(init.status, 200);
  assert.equal((init.body.result as { serverInfo: { name: string } }).serverInfo.name, "bizos");

  const listed = await dispatchMcpRequest(user, {
    jsonrpc: "2.0",
    id: 2,
    method: "tools/list",
    params: {},
  });
  const tools = (listed.body.result as { tools: { name: string }[] }).tools;
  assert.ok(tools.length >= 10);

  const templates = await dispatchMcpRequest(user, {
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "list_templates", arguments: {} },
  });
  assert.equal(templates.status, 200);
  const tmplResult = templates.body.result as { isError?: boolean; structuredContent?: { templates: unknown[] } };
  assert.notEqual(tmplResult.isError, true);
  assert.ok((tmplResult.structuredContent?.templates?.length ?? 0) > 0);

  const session = await dispatchMcpRequest(user, {
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: { name: "get_session", arguments: {} },
  });
  const sess = session.body.result as { structuredContent?: { user: { id: string } } };
  assert.equal(sess.structuredContent?.user.id, user.id);
});

test("dispatchMcpRequest rejects unknown and disallowed tools", async () => {
  const { upsertUserForAuth } = await import("../store");
  const { dispatchMcpRequest } = await import("./server");

  const user = await upsertUserForAuth({
    email: `mcp-deny-${Date.now()}@example.com`,
    name: "Deny",
    authSubject: null,
  });

  const unknown = await dispatchMcpRequest(user, {
    jsonrpc: "2.0",
    id: 5,
    method: "tools/call",
    params: { name: "approve_outreach", arguments: {} },
  });
  assert.equal(unknown.status, 200);
  assert.ok(unknown.body.error || (unknown.body.result as { isError?: boolean })?.isError);

  const bogus = await dispatchMcpRequest(user, {
    jsonrpc: "2.0",
    id: 6,
    method: "tools/call",
    params: { name: "not_a_real_tool", arguments: {} },
  });
  assert.ok(bogus.body.error);
});

test("GET /api/mcp returns transport info", async () => {
  const { GET } = await import("../../app/api/mcp/route");
  const res = await GET();
  assert.equal(res.status, 200);
  const json = (await res.json()) as { discovery: string };
  assert.equal(json.discovery, "/.well-known/mcp.json");
});