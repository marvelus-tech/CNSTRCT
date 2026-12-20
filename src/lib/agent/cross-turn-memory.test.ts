import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { buildLiveChatMessages } from "./model";
import type { ModelInput } from "./contracts";
import type { StoredMessage } from "../types";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-memory-"));

test("buildLiveChatMessages includes prior-turn notices and user messages", () => {
  const prior: StoredMessage[] = [
    {
      id: "p1",
      agentId: "agt_o",
      seq: 1,
      kind: "message",
      createdAt: 1,
      body: { role: "user", text: "We focus on couches in Melbourne." },
    },
    {
      id: "p2",
      agentId: "agt_o",
      seq: 2,
      kind: "notice",
      createdAt: 2,
      body: { tone: "info", text: "Scout is waiting for you to approve a shell command." },
    },
  ];
  const turnRows: StoredMessage[] = [
  ...prior,
    {
      id: "c1",
      agentId: "agt_o",
      seq: 3,
      kind: "message",
      createdAt: 3,
      body: { role: "user", text: "What did Scout find?" },
    },
  ];
  const input = {
    agent: { id: "agt_o", role: "orchestrator", name: "Bizzie" },
    business: { id: "biz", name: "Co", city: "Melbourne", templateId: "home-services" },
    profile: { userId: "u", location: "Melbourne" },
    trigger: { type: "user", text: "What did Scout find?" },
    turnRows,
    leads: [],
  } as unknown as ModelInput;
  const messages = buildLiveChatMessages(input);
  const joined = messages.map((message) => String(message.content ?? "")).join("\n");
  assert.match(joined, /couches in Melbourne/);
  assert.match(joined, /Scout is waiting/);
});