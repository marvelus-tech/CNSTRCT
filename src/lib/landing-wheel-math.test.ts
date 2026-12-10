import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hubRadiusPx,
  spokeClearsBezel,
  spokeDisplayOpacity,
  spokeOnRightSide,
  spokeWorldDeg,
  wheelEastSlotIndex,
  wheelMetricsForStage,
  wheelSlotStepDeg,
} from "./landing-wheel-math";
import { LANDING_BOT_ACTIVITY_RING_WHEEL } from "./landing-operational-flow";

describe("landing-wheel-math", () => {
  const N = LANDING_BOT_ACTIVITY_RING_WHEEL.length;

  it("uses ~22° spoke step", () => {
    const step = wheelSlotStepDeg(N);
    assert.ok(step >= 20 && step <= 24, `step=${step}`);
  });

  it("hub radius clears bezel through ±52°", () => {
    const m = wheelMetricsForStage(1152, 448, 116);
    assert.ok(m.hubR - m.computerHalf >= 7);
    for (const deg of [0, 30, -35, 65, -65]) {
      assert.ok(spokeClearsBezel(deg, m), `world ${deg}`);
    }
  });

  it("hides left hemisphere spokes", () => {
    assert.equal(spokeDisplayOpacity(180, false), 0);
    assert.equal(spokeOnRightSide(100), false);
    assert.ok(spokeDisplayOpacity(0, false) > 0);
  });

  it("wheelEastSlotIndex tracks east", () => {
    const step = 360 / N;
    assert.equal(wheelEastSlotIndex(0, N), 0);
    assert.equal(wheelEastSlotIndex(step, N), N - 1);
  });
});