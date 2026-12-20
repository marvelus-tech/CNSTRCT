import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-policy-"));

test("internal workspace tools allow by default; shell and send still ask", async () => {
  const { createUser, saveProfile } = await import("../store");
  const { openDesk } = await import("./provision");
  const { policyFor } = await import("./policy");

  const user = await createUser({ email: "policy@cnstrct.local", name: "Policy" });
  const profile = {
    userId: user.id,
    interests: "",
    skills: "",
    hasIdea: false,
    ideaText: "",
    space: "none" as const,
    capital: "none" as const,
    trades: "no" as const,
    location: "Austin",
    constraints: "",
  };
  await saveProfile(profile);
  const desk = await openDesk(user.id, profile);
  const scout = desk.agents.find((agent) => agent.role === "scout")!;
  const scope = { businessId: desk.business.id, agentId: scout.id };

  assert.equal((await policyFor(user.id, "read_file", scope)).decision, "allow");
  assert.equal((await policyFor(user.id, "write_file", scope)).decision, "allow");
  assert.equal((await policyFor(user.id, "list_files", scope)).decision, "allow");
  assert.equal((await policyFor(user.id, "screenshot", scope)).decision, "allow");
  assert.equal((await policyFor(user.id, "update_lead_pipeline", scope)).decision, "allow");
  assert.equal((await policyFor(user.id, "shell", scope)).decision, "ask");
  assert.equal((await policyFor(user.id, "send_outreach", scope)).decision, "ask");
  assert.equal((await policyFor(user.id, "spend", scope)).decision, "ask");
  assert.equal(
    (await policyFor(user.id, "web_research", { ...scope, args: { url: "https://www.example.com" } })).decision,
    "allow",
  );
});