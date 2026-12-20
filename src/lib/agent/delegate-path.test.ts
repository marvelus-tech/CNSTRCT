import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-delegate-"));
delete process.env.ORGO_API_KEY;
delete process.env.XAI_API_KEY;
delete process.env.OPENAI_API_KEY;

const profile = {
  userId: "",
  interests: "woodworking",
  skills: "talking to neighbors",
  hasIdea: false,
  ideaText: "",
  space: "corner" as const,
  capital: "none" as const,
  trades: "maybe" as const,
  location: "Austin, TX",
  constraints: "",
};

test("orchestrator message triggers delegate tool, task row, and specialist approval", async () => {
  const { createUser, insertLead, listRows, listTasks, saveProfile } = await import("../store");
  const { openDesk } = await import("./provision");
  const { enqueue } = await import("./loop");

  const user = await createUser({ email: "delegate@cnstrct.local", name: "Owner" });
  await saveProfile({ ...profile, userId: user.id });
  const desk = await openDesk(user.id, { ...profile, userId: user.id });
  const bizzie = desk.agents.find((agent) => agent.role === "orchestrator")!;
  const matcher = desk.agents.find((agent) => agent.role === "matcher")!;
  await insertLead({
    businessId: desk.business.id,
    name: "Jamie Kim",
    phone: "555-0101",
    address: "9 Elm St",
    service: "Gutter clean",
    source: "test",
  });

  await enqueue(bizzie.id, { type: "user", text: "Check the newest lead and draft an intro." });

  const orchestratorRows = await listRows(bizzie.id);
  assert.ok(orchestratorRows.some((row) => row.kind === "tool-call" && row.body.name === "delegate"));
  assert.ok(orchestratorRows.some((row) => row.kind === "tool-result" && row.body.tool === "delegate"));

  const tasks = await listTasks(desk.business.id);
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0]?.toAgentId, matcher.id);

  const specialistRows = await listRows(matcher.id);
  const pending = specialistRows.find((row) => row.kind === "card" && row.body.status === "pending");
  assert.ok(pending);
  assert.ok(
    pending?.body.tool === "send_match" ||
      pending?.body.tool === "shell" ||
      pending?.body.tool === "write_file",
  );
});