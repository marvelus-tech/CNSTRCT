import assert from "node:assert/strict";
import test from "node:test";

import {
  LANDING_BOT_ACTIVITY_RING,
  LANDING_BOT_ACTIVITY_RING_WHEEL,
  LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE,
  LANDING_OPERATIONAL_FLOW_COPY,
  LANDING_OPERATIONAL_FLOW_STEPS,
  OPERATIONAL_FLOW_GRADIENTS,
  ringIndexForAcquisitionLabel,
  wheelRingDense,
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

test("dense wheel ring doubles base spokes", () => {
  assert.equal(
    LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE.length,
    LANDING_BOT_ACTIVITY_RING_WHEEL.length * 2,
  );
  assert.deepEqual(
    wheelRingDense(LANDING_BOT_ACTIVITY_RING_WHEEL, 2),
    LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE,
  );
  assert.equal(LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE[0], "Site goes live");
});

test("activity ring has enough labels and includes all acquisition step labels", () => {
  assert.ok(LANDING_BOT_ACTIVITY_RING.length >= 24);
  assert.ok(LANDING_BOT_ACTIVITY_RING.length <= 36);
  for (const step of LANDING_OPERATIONAL_FLOW_STEPS) {
    assert.ok(
      LANDING_BOT_ACTIVITY_RING.includes(step.label),
      `ring should include ${step.label}`,
    );
  }
});

test("ringIndexForAcquisitionLabel finds indices and respects startHint", () => {
  const ring = ["a", "b", "Site goes live", "c", "Site goes live"] as const;
  assert.equal(ringIndexForAcquisitionLabel("Site goes live", ring), 2);
  assert.equal(ringIndexForAcquisitionLabel("Site goes live", ring, 3), 4);
  assert.equal(ringIndexForAcquisitionLabel("missing", ring), -1);
  assert.equal(ringIndexForAcquisitionLabel("Site goes live", LANDING_BOT_ACTIVITY_RING), 0);
});

test("landing operational flow lead is the niche flows line", () => {
  assert.equal(
    LANDING_OPERATIONAL_FLOW_COPY.lead,
    "Every niche gets its own flows. This is the default acquisition loop your founding team orchestrates on day one. You can swap steps later as the business matures.",
  );
});