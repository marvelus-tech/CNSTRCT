import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  focalMeridianX,
  wheelEastSlotIndex,
  wheelHubAnchor,
  wheelMetricsForStage,
  wheelSlotRotateDeg,
} from "./landing-wheel-math";

describe("landing-wheel-math", () => {
  const N = 28;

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
    const m = wheelMetricsForStage(400, 300);
    const a = wheelHubAnchor(m);
    assert.equal(a.left, m.cx);
    assert.equal(a.top, m.cy);
  });

  it("focal meridian sits east of clip band at common stage widths", () => {
    for (const w of [390, 1152]) {
      const h = w < 500 ? 22 * 16 : 26.25 * 16;
      const m = wheelMetricsForStage(w, h);
      const focalX = focalMeridianX(m);
      const clipLeft = w * 0.22;
      assert.ok(focalX > clipLeft, `w=${w} focal ${focalX} vs clip ${clipLeft}`);
    }
  });
});