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
  assert.equal(provisionStatusLabel("failed"), "Needs retry");
});

test("provisioningJobLabel names providers", () => {
  assert.equal(provisioningJobLabel("orgo", "succeeded"), "Orgo ready");
  assert.equal(provisioningJobLabel("composio", "failed"), "Composio needs retry");
});

test("provisionStatusTooltip explains owner-facing states", () => {
  assert.match(provisionStatusTooltip("ready"), /finished setup/i);
  assert.match(provisionStatusTooltip("failed"), /failed/i);
});

test("provisioningJobTooltip names each integration", () => {
  assert.match(provisioningJobTooltip("orgo", "succeeded"), /remote workspace/i);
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
});

test("customerProvisionError falls back when lastError empty", () => {
  assert.match(customerProvisionError("orgo", null), /Orgo/i);
});

test("redactedProvisionErrorTooltip strips long tokens", () => {
  const tip = redactedProvisionErrorTooltip("Treg PUT budget: org_id must be integer for 1234567890");
  assert.ok(tip);
  assert.doesNotMatch(tip!, /1234567890/);
});