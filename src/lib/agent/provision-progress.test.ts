import assert from "node:assert/strict";
import test from "node:test";

import {
  CUSTOMER_PROVISION_HEADLINE_READY,
  CUSTOMER_PROVISION_HEADLINE_SETTING_UP,
} from "./customer-provisioning-copy";
import { mapProvisionProgress, orgoSpecialistToolsReady } from "./provision-progress";

test("mapProvisionProgress orders composio, treg, orgo", () => {
  const progress = mapProvisionProgress("provisioning", [
    { provider: "orgo", status: "pending" },
    { provider: "treg", status: "succeeded" },
    { provider: "composio", status: "succeeded" },
  ]);
  assert.deepEqual(
    progress.steps.map((step) => step.id),
    ["composio", "treg", "orgo"],
  );
  assert.equal(progress.steps[0]?.state, "done");
  assert.equal(progress.steps[1]?.state, "done");
  assert.equal(progress.steps[2]?.state, "active");
});

test("orgo running exposes honest ETA substep and detail", () => {
  const progress = mapProvisionProgress("provisioning", [
    { provider: "composio", status: "succeeded" },
    { provider: "treg", status: "succeeded" },
    { provider: "orgo", status: "running" },
  ]);
  assert.match(progress.orgoSubstep ?? "", /2–5 minutes/);
  assert.match(progress.detail, /2–5 minutes/);
});

test("failed orgo marks step failed", () => {
  const progress = mapProvisionProgress("failed", [
    { provider: "composio", status: "succeeded" },
    { provider: "treg", status: "succeeded" },
    { provider: "orgo", status: "failed", lastError: "Orgo timeout" },
  ]);
  assert.equal(progress.headline, "Almost there");
  assert.equal(progress.steps[2]?.state, "failed");
  assert.ok(progress.steps[2]?.subtitle);
  assert.doesNotMatch(progress.steps[2]?.subtitle ?? "", /\bOrgo\b/);
});

test("orgo capacity failure uses launch-readiness detail on construct", () => {
  const progress = mapProvisionProgress("failed", [
    { provider: "composio", status: "succeeded" },
    { provider: "treg", status: "succeeded" },
    {
      provider: "orgo",
      status: "failed",
      lastError: "Orgo POST /computers: Free includes 1 computer.",
    },
  ]);
  assert.match(progress.detail, /capacity/i);
  assert.doesNotMatch(progress.detail, /POST|\/computers/i);
});

test("partial status uses Almost there headline", () => {
  const progress = mapProvisionProgress("partial", [
    { provider: "composio", status: "succeeded" },
    { provider: "treg", status: "failed", lastError: "Treg org id must be numeric" },
    { provider: "orgo", status: "pending" },
  ]);
  assert.equal(progress.headline, "Almost there");
  assert.match(progress.steps[1]?.subtitle ?? "", /prospecting/i);
});

test("ready and provisioning headlines use biz voice", () => {
  const ready = mapProvisionProgress("ready", [
    { provider: "composio", status: "succeeded" },
    { provider: "treg", status: "succeeded" },
    { provider: "orgo", status: "succeeded" },
  ]);
  assert.equal(ready.headline, CUSTOMER_PROVISION_HEADLINE_READY);

  const fresh = mapProvisionProgress("provisioning", [
    { provider: "composio", status: "pending" },
    { provider: "treg", status: "pending" },
    { provider: "orgo", status: "pending" },
  ]);
  assert.equal(fresh.headline, CUSTOMER_PROVISION_HEADLINE_SETTING_UP);
});

test("orgoSpecialistToolsReady requires succeeded", () => {
  assert.equal(
    orgoSpecialistToolsReady([
      { provider: "orgo", status: "skipped" },
    ]),
    false,
  );
  assert.equal(
    orgoSpecialistToolsReady([
      { provider: "orgo", status: "succeeded" },
    ]),
    true,
  );
});