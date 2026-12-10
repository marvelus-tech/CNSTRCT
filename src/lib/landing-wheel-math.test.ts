import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  focalMeridianX,
  wheelEastSlotIndex,
  wheelHubAnchor,
  wheelMetricsForStage,
  wheelSlotRotateDeg,
  wheelSlotStepDeg,
} from "./landing-wheel-math";
import { LANDING_BOT_ACTIVITY_RING_WHEEL } from "./landing-operational-flow";

const MOBILE_COMPUTER_PX = 5 * 16;
const DESKTOP_COMPUTER_PX = 6.25 * 16;

describe("landing-wheel-math", () => {
  const N = LANDING_BOT_ACTIVITY_RING_WHEEL.length;

  it("wheel uses ~20° spoke step for readable right arc", () => {
    const step = wheelSlotStepDeg(N);
    assert.ok(step >= 20 && step <= 24, `step=${step}`);
  });

  it("wheelSlotRotateDeg spaces labels evenly with slot 0 at east", () => {
    assert.equal(wheelSlotRotateDeg(0, N), 0);
    assert.equal(wheelSlotRotateDeg(1, N), 360 / N);
  });

  it("wheelEastSlotIndex tracks the spoke at 3 o'clock", () => {
    const step = 360 / N;
    assert.equal(wheelEastSlotIndex(0, N), 0);
    assert.equal(wheelEastSlotIndex(step, N), N - 1);
  });

  it("hubR sits just outside the computer bezel", () => {
    const m = wheelMetricsForStage(400, 300, 80);
    assert.ok(m.hubR > 40 && m.hubR < 52);
    assert.ok(focalMeridianX(m) > m.clipLeft);
  });
});