import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { normalizeBusinessArtifactPath } from "./business-artifacts";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-artifacts-"));
delete process.env.ORGO_API_KEY;
delete process.env.XAI_API_KEY;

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

test("normalizeBusinessArtifactPath blocks traversal", () => {
  assert.equal(normalizeBusinessArtifactPath("notes/ok.md"), "notes/ok.md");
  assert.equal(normalizeBusinessArtifactPath("../secrets"), null);
  assert.equal(normalizeBusinessArtifactPath("notes/../x"), null);
});

test("scout write_file is visible to matcher via business_artifacts", async () => {
  const { createUser, saveProfile } = await import("./store");
  const { openDesk } = await import("./agent/provision");
  const { runTool } = await import("./agent/tools");
  const { readSandboxFile } = await import("./agent/sandbox");

  const user = await createUser({ email: "shared@cnstrct.local", name: "Shared" });
  const local = { ...profile, userId: user.id };
  await saveProfile(local);
  const desk = await openDesk(user.id, local);
  const scout = desk.agents.find((agent) => agent.role === "scout")!;
  const matcher = desk.agents.find((agent) => agent.role === "matcher")!;

  const body = "# Shared scout note\n\nMatcher should read this.";
  await runTool("write_file", { path: "notes/shared-scout.md", content: body }, {
    agent: scout,
    business: desk.business,
    city: desk.business.city,
  });

  const fromMatcher = await readSandboxFile(matcher.id, "notes/shared-scout.md");
  assert.match(fromMatcher, /Matcher should read this/);
});