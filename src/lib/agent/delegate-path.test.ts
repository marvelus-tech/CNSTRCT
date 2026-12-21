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

function clippingTeamAgents() {
  return [
    {
      id: "ken",
      businessId: "biz",
      userId: "u",
      role: "scout" as const,
      name: "Ken",
      title: "Clip scout",
      specialty: "",
      instructions: "",
      status: "active" as const,
      orgoComputerId: null,
      tools: [],
      tokensUsed: 0,
      computerSeconds: 0,
      createdAt: 0,
    },
    {
      id: "rae",
      businessId: "biz",
      userId: "u",
      role: "matcher" as const,
      name: "Rae",
      title: "Edit QA",
      specialty: "",
      instructions: "",
      status: "active" as const,
      orgoComputerId: null,
      tools: [],
      tokensUsed: 0,
      computerSeconds: 0,
      createdAt: 0,
    },
  ];
}

test("resolveDelegateRole accepts role keys, titles, and first names", async () => {
  const { resolveDelegateRole } = await import("./team");
  const team = clippingTeamAgents();
  assert.deepEqual(resolveDelegateRole(team, "scout"), { ok: true, role: "scout" });
  assert.deepEqual(resolveDelegateRole(team, "matcher"), { ok: true, role: "matcher" });
  assert.deepEqual(resolveDelegateRole(team, "SCOUT"), { ok: true, role: "scout" });
  assert.deepEqual(resolveDelegateRole(team, " Ken "), { ok: true, role: "scout" });
  assert.deepEqual(resolveDelegateRole(team, "rae"), { ok: true, role: "matcher" });
  assert.deepEqual(resolveDelegateRole(team, "Clip scout"), { ok: true, role: "scout" });
  assert.deepEqual(resolveDelegateRole(team, "edit qa"), { ok: true, role: "matcher" });
  assert.deepEqual(resolveDelegateRole(team, "clip-scout"), { ok: true, role: "scout" });
});

test("resolveDelegateRole rejects unknown targets cleanly", async () => {
  const { resolveDelegateRole } = await import("./team");
  const team = clippingTeamAgents();
  assert.equal(resolveDelegateRole(team, "Bizzie").ok, false);
  assert.equal(resolveDelegateRole(team, "").ok, false);
  assert.match(String((resolveDelegateRole(team, "nobody") as { error: string }).error), /Unknown delegate target/);
});

test("delegate tool resolves first-name targets without error status", async () => {
  const { createUser, insertBusiness, insertAgent, saveProfile } = await import("../store");
  const { runTool } = await import("./tools");

  const user = await createUser({ email: "ken-delegate@cnstrct.local", name: "Owner" });
  await saveProfile({ ...profile, userId: user.id });
  const business = await insertBusiness({
    userId: user.id,
    templateId: "content-clipping",
    name: "Clip Studio",
    slug: "clip-studio-delegate",
    city: "Austin",
    profileJson: JSON.stringify(profile),
  });
  const bizzie = await insertAgent({
    businessId: business.id,
    userId: user.id,
    role: "orchestrator",
    name: "Bizzie",
    title: "Chief of staff",
    specialty: "",
    instructions: "",
    status: "active",
    tools: ["delegate"],
  });
  await insertAgent({
    businessId: business.id,
    userId: user.id,
    role: "scout",
    name: "Ken",
    title: "Clip scout",
    specialty: "",
    instructions: "",
    status: "active",
  });
  await insertAgent({
    businessId: business.id,
    userId: user.id,
    role: "matcher",
    name: "Rae",
    title: "Edit QA",
    specialty: "",
    instructions: "",
    status: "active",
  });

  const outcome = await runTool(
    "delegate",
    { role: "Ken", task: "Queue a source pass on today's niche." },
    { agent: bizzie, business, city: business.city },
  );
  assert.equal(outcome.status, "done");
  assert.equal(outcome.handoff?.role, "scout");
});