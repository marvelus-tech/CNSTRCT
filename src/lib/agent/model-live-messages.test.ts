import assert from "node:assert/strict";
import test from "node:test";
import { buildLiveChatMessages, parseToolCalls } from "./model";
import type { ModelInput } from "./contracts";
import type { Agent, Business, Profile, StoredMessage } from "../types";

function stubInput(partial: Partial<ModelInput> & Pick<ModelInput, "trigger" | "turnRows">): ModelInput {
  const agent = {
    id: "agt_1",
    role: "scout",
    name: "Scout",
    tools: ["shell"],
    businessId: "biz_1",
    userId: "usr_1",
    computerSeconds: 0,
    orgoComputerId: null,
  } as Agent;
  const business = {
    id: "biz_1",
    name: "Test Co",
    city: "Austin",
    templateId: "home-services",
    userId: "usr_1",
  } as Business;
  const profile = { userId: "usr_1", location: "Austin" } as Profile;
  return {
    agent,
    business,
    profile,
    leads: [],
    ...partial,
  };
}

test("buildLiveChatMessages includes delegated task instruction for specialists", () => {
  const turnRows: StoredMessage[] = [
    {
      id: "m1",
      agentId: "agt_1",
      seq: 1,
      kind: "event",
      createdAt: 1,
      body: { event: "task", text: "Scan listings and save notes.", taskId: "tsk_1" },
    },
  ];
  const messages = buildLiveChatMessages(
    stubInput({
      trigger: { type: "task", taskId: "tsk_1", instruction: "Scan listings and save notes." },
      turnRows,
    }),
  );
  const users = messages.filter((message) => message.role === "user");
  assert.ok(users.some((message) => String(message.content).includes("Scan listings and save notes.")));
});

test("buildLiveChatMessages injects routine prompt once from the routine-run event", () => {
  const turnRows: StoredMessage[] = [
    {
      id: "m1",
      agentId: "agt_1",
      seq: 1,
      kind: "event",
      createdAt: 1,
      body: { event: "routine-run", text: "Running routine: Morning sweep", routineId: "rtn_1" },
    },
    {
      id: "m2",
      agentId: "agt_1",
      seq: 2,
      kind: "tool-call",
      createdAt: 2,
      body: { callId: "call_1", name: "list_files", args: {}, status: "running" },
    },
    {
      id: "m3",
      agentId: "agt_1",
      seq: 3,
      kind: "tool-result",
      createdAt: 3,
      body: { callId: "call_1", tool: "list_files", status: "done", output: "notes/foo.md" },
    },
  ];
  const messages = buildLiveChatMessages(
    stubInput({
      trigger: { type: "routine", routineId: "rtn_1", name: "Morning sweep", prompt: "List workspace files and summarize." },
      turnRows,
    }),
  );
  const routineLines = messages.filter(
    (message) => message.role === "user" && String(message.content).includes("Morning sweep"),
  );
  assert.equal(routineLines.length, 1);
  const assistantTool = messages.find((message) => message.role === "assistant" && message.tool_calls);
  assert.ok(assistantTool);
  const toolMessage = messages.find((message) => message.role === "tool" && message.tool_call_id === "call_1");
  assert.ok(toolMessage);
  assert.equal(
    messages.filter((message) => message.role === "user" && String(message.content).startsWith("Tool list_files")).length,
    0,
  );
});

test("parseToolCalls returns a clean error for malformed JSON arguments", () => {
  const parsed = parseToolCalls([
    { id: "c1", function: { name: "shell", arguments: "{not-json" } },
  ]);
  assert.equal(parsed.calls.length, 0);
  assert.match(String(parsed.parseError), /invalid JSON/i);
});