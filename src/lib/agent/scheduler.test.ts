import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-scheduler-"));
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

test("runDueRoutines queues due orchestrator routines and skips when business is paused", async () => {
  const {
    createUser,
    getRoutine,
    listRoutines,
    saveProfile,
    setBusinessRoutinesPaused,
    updateRoutineSchedule,
  } = await import("../store");
  const { openDesk } = await import("./provision");
  const { runDueRoutines } = await import("./scheduler");

  const user = await createUser({ email: "cron@cnstrct.local", name: "Cron" });
  await saveProfile({ ...profile, userId: user.id });
  const desk = await openDesk(user.id, { ...profile, userId: user.id });
  const bizzie = desk.agents.find((agent) => agent.role === "orchestrator")!;
  const routines = await listRoutines(bizzie.id);
  const morning = routines[0];
  assert.ok(morning);

  await updateRoutineSchedule(morning.id, { nextRunAt: Date.now() - 60_000, enabled: true });
  let result = await runDueRoutines();
  assert.ok(result.queued >= 1);

  const after = await getRoutine(morning.id);
  assert.ok((after?.lastRunAt ?? 0) > 0);

  await updateRoutineSchedule(morning.id, { nextRunAt: Date.now() - 60_000 });
  await setBusinessRoutinesPaused(desk.business.id, true);
  result = await runDueRoutines();
  assert.ok(result.skipped >= 1);
  await setBusinessRoutinesPaused(desk.business.id, false);
});