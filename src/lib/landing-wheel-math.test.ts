import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hubRadiusPx,
  spokeClearsBezel,
  spokeDisplayOpacity,
  spokeEastGapPx,
  WHEEL_EAST_AIR_PX_DESKTOP,
  WHEEL_EAST_AIR_PX_MOBILE,
  wheelEastAirPx,
  wheelEastSlotIndex,
  wheelMetricsForStage,
  wheelSlotStepDeg,
} from "./landing-wheel-math";
import {
  LANDING_BOT_ACTIVITY_RING_WHEEL,
  LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE,
  wheelRingDense,
} from "./landing-operational-flow";

describe("landing-wheel-math", () => {
  const N = LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE.length;

  it("dense ring is 2× base wheel", () => {
    assert.equal(N, LANDING_BOT_ACTIVITY_RING_WHEEL.length * 2);
    assert.equal(wheelRingDense(LANDING_BOT_ACTIVITY_RING_WHEEL).length, N);
  });

  it("uses ~11.25° spoke step for 32 labels", () => {
    const step = wheelSlotStepDeg(N);
    assert.ok(step >= 10.5 && step <= 12, `step=${step}`);
  });

  it("desktop and mobile east air bands", () => {
    assert.ok(WHEEL_EAST_AIR_PX_DESKTOP >= 72 && WHEEL_EAST_AIR_PX_DESKTOP <= 84);
    assert.ok(WHEEL_EAST_AIR_PX_MOBILE >= 40 && WHEEL_EAST_AIR_PX_MOBILE <= 52);
    assert.equal(wheelEastAirPx(false), WHEEL_EAST_AIR_PX_DESKTOP);
    assert.equal(wheelEastAirPx(true), WHEEL_EAST_AIR_PX_MOBILE);
  });

  it("steep spokes may fail bezel; east clears", () => {
    const m = wheelMetricsForStage(1152, 448, 116, false);
    assert.ok(spokeEastGapPx(m) >= 72 && spokeEastGapPx(m) <= 84);
    assert.ok(spokeClearsBezel(0, m));
    assert.ok(!spokeClearsBezel(70, m));
    const mobile = wheelMetricsForStage(390, 844, 92, true);
    assert.ok(spokeEastGapPx(mobile) >= 40 && spokeEastGapPx(mobile) <= 52);
  });

  it("hub radius is computerHalf + air", () => {
    const half = 58;
    assert.equal(hubRadiusPx(half, WHEEL_EAST_AIR_PX_DESKTOP), half + 78);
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