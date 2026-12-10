import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  focalMeridianX,
  labelTransform,
  opacityAtTheta,
  shortestAngularDistance,
  spinForFocalIndex,
  spinTowardTarget,
  thetaForIndex,
  wheelMetricsForStage,
  WHEEL_TAU,
} from "./landing-wheel-math";

describe("landing-wheel-math", () => {
  const N = 28;

  it("thetaForIndex spaces N labels evenly from top", () => {
    assert.ok(Math.abs(thetaForIndex(0, N) + Math.PI / 2) < 1e-9);
    const step = WHEEL_TAU / N;
    for (let i = 1; i < N; i++) {
      const d = thetaForIndex(i, N) - thetaForIndex(i - 1, N);
      assert.ok(Math.abs(d - step) < 1e-9, `gap at ${i}`);
    }
  });

  it("spinForFocalIndex places focal at meridian θ=0", () => {
    for (let k = 0; k < N; k++) {
      const spin = spinForFocalIndex(k, N);
      const display = thetaForIndex(k, N) + spin;
      const wrapped = ((display % WHEEL_TAU) + WHEEL_TAU) % WHEEL_TAU;
      const east = 0;
      const alt = WHEEL_TAU;
      assert.ok(
        Math.abs(wrapped - east) < 1e-6 || Math.abs(wrapped - alt) < 1e-6,
        `k=${k} display=${display}`,
      );
    }
  });

  it("opacityAtTheta is 1 at focal and falls off with angle", () => {
    assert.equal(opacityAtTheta(0), 1);
    const near = opacityAtTheta(0.3);
    const mid = opacityAtTheta(Math.PI / 4);
    const far = opacityAtTheta(Math.PI / 2);
    assert.ok(near > mid && mid > far);
    assert.ok(far <= 0.1);
  });

  it("shortestAngularDistance is symmetric and capped at π", () => {
    assert.equal(shortestAngularDistance(0, 0), 0);
    assert.ok(Math.abs(shortestAngularDistance(3, 3 + WHEEL_TAU) - 0) < 1e-9);
    assert.ok(Math.abs(shortestAngularDistance(0, Math.PI) - Math.PI) < 1e-9);
  });

  it("spinTowardTarget picks the short arc", () => {
    const current = 0.1;
    const target = spinForFocalIndex(10, N);
    const next = spinTowardTarget(current, target);
    assert.ok(Math.abs(next - target) < Math.PI);
  });

  it("metrics keep focal meridian inside the visible clip band at 390px mobile", () => {
    const w = 390;
    const h = 28 * 16;
    const m = wheelMetricsForStage(w, h, true);
    const focalX = focalMeridianX(m);
    const clipLeft = w * 0.26;
    assert.ok(focalX > clipLeft, `focal left of clip: ${focalX} vs ${clipLeft}`);
    assert.ok(focalX < w * 0.95, `focal off-screen right: ${focalX}`);
  });

  it("desktop metrics keep focal meridian inside clip at ~1152px stage", () => {
    const w = 1152;
    const h = 26.25 * 16;
    const m = wheelMetricsForStage(w, h, false);
    const focalX = focalMeridianX(m);
    const clipLeft = w * 0.26;
    assert.ok(focalX > clipLeft, `focal left of clip: ${focalX} vs ${clipLeft}`);
    assert.ok(focalX < w * 0.92, `focal too far right: ${focalX}`);
  });

  it("labelTransform snaps world rotation horizontal at focal meridian", () => {
    const k = 5;
    const spin = spinForFocalIndex(k, N);
    const thetaSlot = thetaForIndex(k, N);
    const { rotDeg } = labelTransform(100, 200, 48, 44, thetaSlot, spin);
    const worldRot = rotDeg + (spin * 180) / Math.PI;
    assert.ok(Math.abs(worldRot) < 0.01 || Math.abs(worldRot - 360) < 0.01);
  });

  it("labelTransform places anchor on hub ellipse (inner edge target)", () => {
    const cx = 80;
    const cy = 200;
    const hubRx = 60;
    const hubRy = 55;
    const theta = 0;
    const { x, y } = labelTransform(cx, cy, hubRx, hubRy, theta, 0);
    assert.ok(Math.abs(x - (cx + hubRx)) < 1e-6);
    assert.ok(Math.abs(y - cy) < 1e-6);
    assert.ok(Math.abs(labelTransform(cx, cy, hubRx, hubRy, theta, 0).rotDeg) < 1e-9);
  });
});