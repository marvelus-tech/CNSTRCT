import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { mock } from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-maxsteps-"));
delete process.env.XAI_API_KEY;
delete process.env.OPENAI_API_KEY;

const profile = {
  userId: "",
  interests: "",
  skills: "",
  hasIdea: false,
  ideaText: "",
  space: "none" as const,
  capital: "none" as const,
  trades: "no" as const,
  location: "Austin, TX",
  constraints: "",
};

test("specialist settles task when MAX_STEPS is exhausted", async () => {
  const model = await import("./model");
  const restore = mock.method(model, "mockModel", () => ({
    text: "",
    calls: [{ name: "list_files", arguments: {} }],
    tokens: 1,
  }));
  try {
    const { createUser, insertTask, listTasks, saveProfile, setTaskStatus } = await import("../store");
    const { openDesk } = await import("./provision");
    const { enqueue } = await import("./loop");

    const user = await createUser({ email: "maxsteps@cnstrct.local", name: "Steps" });
    const local = { ...profile, userId: user.id };
    await saveProfile(local);
    const desk = await openDesk(user.id, local);
    const scout = desk.agents.find((agent) => agent.role === "scout")!;
    const task = await insertTask({
      businessId: desk.business.id,
      fromAgentId: desk.agents.find((agent) => agent.role === "orchestrator")!.id,
      toAgentId: scout.id,
      instruction: "Keep listing until stopped.",
    });
    await setTaskStatus(task.id, "queued");
    await enqueue(scout.id, { type: "task", taskId: task.id, instruction: task.instruction });
    const finished = (await listTasks(desk.business.id)).find((row) => row.id === task.id);
    assert.ok(finished);
    assert.equal(finished?.status, "reported");
    assert.ok(String(finished?.report).length > 0);
  } finally {
    restore.mock.restore();
  }
});