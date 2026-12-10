import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hubRadiusPx,
  spokeClearsBezel,
  spokeDisplayOpacity,
  spokeEastGapPx,
  WHEEL_EAST_AIR_PX,
  wheelEastSlotIndex,
  wheelMetricsForStage,
  wheelSlotStepDeg,
} from "./landing-wheel-math";
import { LANDING_BOT_ACTIVITY_RING_WHEEL } from "./landing-operational-flow";

describe("landing-wheel-math", () => {
  const N = LANDING_BOT_ACTIVITY_RING_WHEEL.length;

  it("east air gap targets desktop fan spacing", () => {
    assert.ok(WHEEL_EAST_AIR_PX >= 48 && WHEEL_EAST_AIR_PX <= 64);
    const half = 58;
    assert.equal(hubRadiusPx(half), half + WHEEL_EAST_AIR_PX);
  });

  it("uses ~22° spoke step", () => {
    const step = wheelSlotStepDeg(N);
    assert.ok(step >= 20 && step <= 24, `step=${step}`);
  });

  it("steep spokes may fail bezel; east clears", () => {
    const m = wheelMetricsForStage(1152, 448, 116);
    assert.ok(spokeEastGapPx(m) >= 48 && spokeEastGapPx(m) <= 64);
    assert.ok(spokeClearsBezel(0, m));
    assert.ok(!spokeClearsBezel(70, m));
  });

  it("wheelEastSlotIndex tracks east", () => {
    const step = 360 / N;
    assert.equal(wheelEastSlotIndex(0, N), 0);
    assert.equal(wheelEastSlotIndex(step, N), N - 1);
  });

  it("focal neighbor opacity is full", () => {
    assert.equal(spokeDisplayOpacity(0, true), 1);
  });
});