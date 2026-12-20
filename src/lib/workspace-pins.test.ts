import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-pins-"));

test("listWorkspacePins reads seeded scout files", async () => {
  const { createUser, saveProfile } = await import("./store");
  const { openDesk } = await import("./agent/provision");
  const { maybeBootDesk } = await import("./agent/desk-boot");
  const { listWorkspacePins } = await import("./workspace-pins-server");

  const user = await createUser({ email: "pins@cnstrct.local", name: "Pins" });
  await saveProfile({
    userId: user.id,
    interests: "flipping",
    skills: "x",
    hasIdea: false,
    ideaText: "",
    space: "garage",
    capital: "100-500",
    trades: "no",
    location: "Austin, TX",
    constraints: "",
  });
  const profile = {
    userId: user.id,
    interests: "flipping",
    skills: "x",
    hasIdea: false,
    ideaText: "",
    space: "garage" as const,
    capital: "100-500" as const,
    trades: "no" as const,
    location: "Austin, TX",
    constraints: "",
  };
  const desk = await openDesk(user.id, profile, "marketplace-local-flip");
  await maybeBootDesk(desk.business.id, { previousStatus: "provisioning", newStatus: "ready" });

  const agents = desk.agents.map((a) => ({ id: a.id, role: a.role, name: a.name }));
  const pins = await listWorkspacePins(agents as never, "marketplace-local-flip");
  assert.ok(pins.length >= 3);
  assert.ok(pins.some((pin) => pin.title === "Flip math"));
});