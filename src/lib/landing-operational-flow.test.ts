import assert from "node:assert/strict";
import test from "node:test";

import {
  LANDING_OPERATIONAL_FLOW_COPY,
  LANDING_OPERATIONAL_FLOW_STEPS,
} from "./landing-operational-flow";

test("landing operational flow has seven steps with labels and plan copy", () => {
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS.length, 7);
  assert.equal(
    LANDING_OPERATIONAL_FLOW_STEPS.every((step) => step.label.length > 0 && step.hint.length > 0),
    true,
  );
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS[6]?.label, "First win");
  assert.equal(LANDING_OPERATIONAL_FLOW_COPY.eyebrow, "Out of the box");
  assert.equal(LANDING_OPERATIONAL_FLOW_COPY.title, "A full operating loop, already running.");
});