import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-proactive-"));
delete process.env.ORGO_API_KEY;
delete process.env.XAI_API_KEY;
delete process.env.OPENAI_API_KEY;

test("substantive specialist report enqueues one Bizzie synthesis without delegate loop", async () => {
  const { createUser, saveProfile, listRows } = await import("../store");
  const { openDesk } = await import("./provision");
  const {
    enqueue,
    isSubstantiveSpecialistReport,
    PROACTIVE_SYNTHESIS_MAX_DEPTH,
  } = await import("./loop");

  const report =
    "Cole: Found three underpriced couches within 15km. Top pick nets about $240 after pickup. Draft is on the computer.";
  assert.equal(isSubstantiveSpecialistReport(report), true);

  const user = await createUser({ email: "pro@cnstrct.local", name: "Owner" });
  const profile = {
    userId: user.id,
    interests: "flips",
    skills: "driving",
    hasIdea: false,
    ideaText: "",
    space: "garage" as const,
    capital: "100-500" as const,
    trades: "no" as const,
    location: "Austin, TX",
    constraints: "",
  };
  await saveProfile(profile);
  const desk = await openDesk(user.id, profile, "marketplace-local-flip");
  const bizzie = desk.agents.find((agent) => agent.role === "orchestrator")!;

  await enqueue(bizzie.id, { type: "proactive_synthesis", specialistReport: report, depth: 0 });

  const rows = await listRows(bizzie.id);
  assert.ok(rows.some((row) => row.kind === "message" && row.body.role === "assistant"));
  assert.equal(rows.filter((row) => row.kind === "tool-call" && row.body.name === "delegate").length, 0);

  const deepRowsBefore = rows.length;
  await enqueue(bizzie.id, {
    type: "proactive_synthesis",
    specialistReport: report,
    depth: PROACTIVE_SYNTHESIS_MAX_DEPTH + 1,
  });
  const rowsAfter = await listRows(bizzie.id);
  assert.equal(rowsAfter.length, deepRowsBefore + 1);
});