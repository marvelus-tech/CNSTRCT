import assert from "node:assert/strict";
import test from "node:test";

import {
  LANDING_OPERATIONAL_FLOW_COPY,
  LANDING_OPERATIONAL_FLOW_STEPS,
  OPERATIONAL_FLOW_GRADIENTS,
} from "./landing-operational-flow";

test("landing operational flow has five steps with labels and plan copy", () => {
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS.length, 5);
  assert.equal(
    LANDING_OPERATIONAL_FLOW_STEPS.every((step) => step.label.length > 0 && step.hint.length > 0),
    true,
  );
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS[0]?.label, "Site goes live");
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS[1]?.label, "First outreach");
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS[2]?.label, "Leads come in");
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS[3]?.label, "Meeting booked");
  assert.equal(LANDING_OPERATIONAL_FLOW_STEPS[4]?.label, "First win");
  assert.equal(
    LANDING_OPERATIONAL_FLOW_STEPS.some((step) => step.id === "fit-check"),
    false,
  );
  assert.equal(
    LANDING_OPERATIONAL_FLOW_STEPS.some((step) => step.id === "follow-up"),
    false,
  );
  assert.equal(LANDING_OPERATIONAL_FLOW_COPY.eyebrow, "Out of the box");
  assert.equal(LANDING_OPERATIONAL_FLOW_COPY.title, "A full operating loop, already running.");
});

test("each operational flow step has three gradient stops", () => {
  for (const step of LANDING_OPERATIONAL_FLOW_STEPS) {
    assert.equal(step.gradientStops.length, 3);
    assert.equal(step.gradientStops.every((s) => s.length > 0), true);
  }
  assert.equal(OPERATIONAL_FLOW_GRADIENTS.a.length, 3);
  assert.equal(OPERATIONAL_FLOW_GRADIENTS.b.length, 3);
  assert.equal(OPERATIONAL_FLOW_GRADIENTS.c.length, 3);
  assert.equal(OPERATIONAL_FLOW_GRADIENTS.d.length, 3);
});