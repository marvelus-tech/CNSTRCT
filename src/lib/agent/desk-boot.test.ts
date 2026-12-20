import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { LIVE_TEMPLATE_IDS } from "../copy";

process.env.CNSTRCT_DATA_DIR = mkdtempSync(path.join(tmpdir(), "cnstrct-boot-"));
delete process.env.XAI_API_KEY;
delete process.env.OPENAI_API_KEY;

const profile = {
  userId: "",
  interests: "flipping",
  skills: "negotiation",
  hasIdea: false,
  ideaText: "",
  space: "garage" as const,
  capital: "100-500" as const,
  trades: "no" as const,
  location: "Austin, TX",
  constraints: "",
};

test("maybeBootDesk runs once for marketplace-local-flip", async () => {
  const { createUser, hasAuditKind, listRows, saveProfile } = await import("../store");
  const { openDesk } = await import("./provision");
  const { maybeBootDesk, DESK_BOOT_AUDIT_KIND } = await import("./desk-boot");
  const { sandboxRoot } = await import("./sandbox");

  const user = await createUser({ email: "boot-flip@cnstrct.local", name: "Boot" });
  await saveProfile({ ...profile, userId: user.id });
  const desk = await openDesk(user.id, { ...profile, userId: user.id }, "marketplace-local-flip");
  const scout = desk.agents.find((agent) => agent.role === "scout")!;
  const bizzie = desk.agents.find((agent) => agent.role === "orchestrator")!;

  const first = await maybeBootDesk(desk.business.id, { previousStatus: "provisioning", newStatus: "ready" });
  assert.equal(first.action, "booted");
  assert.ok(first.pinPaths?.length);
  assert.ok((first.routinesQueued ?? 0) >= 1);

  assert.ok(await hasAuditKind(desk.business.id, DESK_BOOT_AUDIT_KIND));
  assert.ok(fs.existsSync(path.join(sandboxRoot(scout.id), "notes", "flip-math.md")));
  assert.ok(fs.existsSync(path.join(sandboxRoot(scout.id), "notes", "saved-searches.md")));
  assert.ok(fs.existsSync(path.join(sandboxRoot(scout.id), "notes", "flip-pack.json")));

  const rows = await listRows(bizzie.id);
  const assistant = rows.find((row) => row.kind === "message" && row.body.role === "assistant");
  assert.ok(assistant);
  assert.match(String(assistant?.body.text ?? ""), /first 15 minutes/i);
  assert.match(String(assistant?.body.text ?? ""), /Routines inside the Bizzie chat panel/i);

  const again = await maybeBootDesk(desk.business.id, { previousStatus: "provisioning", newStatus: "ready" });
  assert.equal(again.action, "skipped");
  assert.equal(again.reason, "already_booted");
});

for (const templateId of LIVE_TEMPLATE_IDS) {
  test(`maybeBootDesk seeds pins for ${templateId}`, async () => {
    const { createUser, saveProfile } = await import("../store");
    const { openDesk } = await import("./provision");
    const { maybeBootDesk } = await import("./desk-boot");
    const { pinCatalogForTemplate } = await import("../workspace-pin-catalog");

    const user = await createUser({ email: `boot-${templateId}@cnstrct.local`, name: "Boot" });
    await saveProfile({ ...profile, userId: user.id });
    const desk = await openDesk(user.id, { ...profile, userId: user.id }, templateId, null, "Australia/Melbourne");
    const bizzie = desk.agents.find((agent) => agent.role === "orchestrator")!;

    const boot = await maybeBootDesk(desk.business.id, { previousStatus: "provisioning", newStatus: "ready" });
    assert.equal(boot.action, "booted");
    assert.ok((boot.pinPaths?.length ?? 0) >= pinCatalogForTemplate(templateId).length);

    const { listRows } = await import("../store");
    const rows = await listRows(bizzie.id);
    const assistant = rows.find((row) => row.kind === "message" && row.body.role === "assistant");
    assert.ok(assistant);
    assert.ok(String(assistant?.body.text ?? "").length > 40);
  });
}