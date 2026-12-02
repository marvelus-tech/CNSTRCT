import assert from "node:assert/strict";
import test from "node:test";

import {
  provisionStatusLabel,
  provisionStatusTooltip,
  provisioningJobLabel,
  provisioningJobTooltip,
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