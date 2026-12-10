import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  focalMeridianX,
  wheelEastSlotIndex,
  wheelHubAnchor,
  wheelMetricsForStage,
  wheelSlotRotateDeg,
} from "./landing-wheel-math";

const MOBILE_COMPUTER_PX = 4.5 * 16;
const DESKTOP_COMPUTER_PX = 5.5 * 16;

describe("landing-wheel-math", () => {
  const N = 42;

  it("wheelSlotRotateDeg spaces labels evenly with slot 0 at east", () => {
    assert.equal(wheelSlotRotateDeg(0, N), 0);
    assert.equal(wheelSlotRotateDeg(1, N), 360 / N);
    assert.ok(Math.abs(wheelSlotRotateDeg(N, N) - 0) < 1e-9);
  });

  it("wheelEastSlotIndex tracks the spoke at 3 o'clock", () => {
    const step = 360 / N;
    assert.equal(wheelEastSlotIndex(0, N), 0);
    assert.equal(wheelEastSlotIndex(step, N), N - 1);
    assert.equal(wheelEastSlotIndex(-step, N), 1);
  });

  it("wheelHubAnchor returns hub center", () => {
    const m = wheelMetricsForStage(400, 300, 72);
    const a = wheelHubAnchor(m);
    assert.equal(a.left, m.cx);
    assert.equal(a.top, m.cy);
  });

  it("focal meridian sits at or just east of the computer clip edge", () => {
    for (const [w, computerPx] of [
      [390, MOBILE_COMPUTER_PX],
      [1152, DESKTOP_COMPUTER_PX],
    ] as const) {
      const h = w < 500 ? 22 * 16 : 26.25 * 16;
      const m = wheelMetricsForStage(w, h, computerPx);
      const focalX = focalMeridianX(m);
      assert.ok(m.clipLeft >= m.cx, "clip should start at computer right edge");
      assert.ok(
        focalX >= m.clipLeft,
        `w=${w} focal ${focalX} should be inside visible arc past clip ${m.clipLeft}`,
      );
    }
  });
});