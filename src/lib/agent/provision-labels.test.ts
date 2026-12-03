import assert from "node:assert/strict";
import test from "node:test";

import {
  customerProvisionError,
  provisionStatusLabel,
  provisionStatusTooltip,
  provisioningJobLabel,
  provisioningJobTooltip,
  redactedProvisionErrorTooltip,
} from "./provision-labels";

test("provisionStatusLabel maps owner-facing copy", () => {
  assert.equal(provisionStatusLabel("ready"), "Ready");
  assert.equal(provisionStatusLabel("pending"), "Setting up business");
  assert.equal(provisionStatusLabel("failed"), "Setup incomplete");
});

test("provisioningJobLabel uses capability names", () => {
  assert.equal(provisioningJobLabel("orgo", "succeeded"), "Agent computers ready");
  assert.equal(provisioningJobLabel("composio", "failed"), "Team tools needs attention");
});

test("provisionStatusTooltip explains owner-facing states", () => {
  assert.match(provisionStatusTooltip("ready"), /finished setup/i);
  assert.doesNotMatch(provisionStatusTooltip("ready"), /\b(Orgo|Composio|Treg)\b/i);
  assert.match(provisionStatusTooltip("failed"), /failed/i);
});

test("provisioningJobTooltip names each capability", () => {
  assert.match(provisioningJobTooltip("orgo", "succeeded"), /Agent computers/i);
  assert.match(provisioningJobTooltip("composio", "failed"), /Gmail/i);
});

test("customerProvisionError maps org id misconfig without leaking secrets", () => {
  const copy = customerProvisionError(
    "treg",
    "Treg org id must be numeric (from Treg dashboard), not org slug.",
  );
  assert.match(copy, /prospecting/i);
  assert.doesNotMatch(copy, /slug/);
  assert.doesNotMatch(copy, /TREG_TOKEN/);
  assert.doesNotMatch(copy, /\bTreg\b/);
});

test("customerProvisionError falls back when lastError empty", () => {
  assert.match(customerProvisionError("orgo", null), /Agent computers/i);
  assert.doesNotMatch(customerProvisionError("orgo", null), /\bOrgo\b/);
});

test("customerProvisionError maps Orgo free-plan quota without leaking API path", () => {
  const copy = customerProvisionError(
    "orgo",
    "Orgo POST /computers: Free includes 1 computer. Starter keeps it on, and more run by the hour.",
  );
  assert.match(copy, /capacity/i);
  assert.doesNotMatch(copy, /\bOrgo\b/);
  assert.doesNotMatch(copy, /POST|\/computers/i);
});

test("redactedProvisionErrorTooltip strips long tokens and vendor names", () => {
  const tip = redactedProvisionErrorTooltip("Treg PUT budget: org_id must be integer for 1234567890");
  assert.ok(tip);
  assert.doesNotMatch(tip!, /1234567890/);
  assert.doesNotMatch(tip!, /\bTreg\b/i);
});