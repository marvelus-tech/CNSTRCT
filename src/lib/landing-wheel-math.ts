export const WHEEL_TAU = Math.PI * 2;

/** Base angle on the wheel for slot `index` (0 = top dead center before spin). */
export function thetaForIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  const i = ((index % count) + count) % count;
  return (i / count) * WHEEL_TAU - Math.PI / 2;
}

/** Wheel rotation so slot `focalIndex` sits at east (θ = 0). */
export function spinForFocalIndex(focalIndex: number, count: number): number {
  return -thetaForIndex(focalIndex, count);
}

export function shortestAngularDistance(a: number, b: number): number {
  const aN = ((a % WHEEL_TAU) + WHEEL_TAU) % WHEEL_TAU;
  const bN = ((b % WHEEL_TAU) + WHEEL_TAU) % WHEEL_TAU;
  return Math.abs(((aN - bN + Math.PI) % WHEEL_TAU) - Math.PI);
}

/** Choose `next` spin closest to `current` (continuous rotation). */
export function spinTowardTarget(currentRad: number, targetRad: number): number {
  const delta =
    ((targetRad - currentRad + Math.PI) % WHEEL_TAU) - Math.PI;
  return currentRad + delta;
}

export function opacityAtTheta(thetaDisplay: number, focalTheta = 0): number {
  const d = shortestAngularDistance(thetaDisplay, focalTheta);
  const t = d / (Math.PI / 2);
  if (t <= 0.15) return 1;
  if (t <= 0.45) return 0.5;
  return Math.max(0.06, 1 - t * 1.1);
}

export type WheelLabelTransform = {
  x: number;
  y: number;
  rotDeg: number;
};

const FOCAL_ROT_SNAP_RAD = 0.12;

/** Label pose in the rotor layer (`thetaSlot` is the fixed rim angle before spin). */
export function labelTransform(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  thetaSlot: number,
  totalSpinRad = 0,
): WheelLabelTransform {
  const x = cx + rx * Math.cos(thetaSlot);
  const y = cy + ry * Math.sin(thetaSlot);
  let rotDeg = (thetaSlot * 180) / Math.PI + 90;
  const thetaDisplay = thetaSlot + totalSpinRad;
  if (shortestAngularDistance(thetaDisplay, 0) <= FOCAL_ROT_SNAP_RAD) {
    rotDeg = (-totalSpinRad * 180) / Math.PI;
  }
  return { x, y, rotDeg };
}

export type WheelStageMetrics = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
};

/** Pixel geometry from measured stage (desktop: large shallow arc; mobile: focal stays in clip). */
export function wheelMetricsForStage(
  width: number,
  height: number,
  mobile: boolean,
): WheelStageMetrics {
  if (mobile) {
    const cx = width * 0.18;
    const cy = height * 0.5;
    // East meridian (focal) ≈ cx + rx must sit inside the clipped band (~28%–100% width).
    const rx = width * 0.72;
    const ry = height * 0.44;
    return { cx, cy, rx, ry };
  }
  const cx = width * 0.2;
  const cy = height * 0.5;
  const rx = width * 1.55;
  const ry = height * 0.95;
  return { cx, cy, rx, ry };
}

/** Horizontal position of the focal meridian (θ = 0) for layout QA. */
export function focalMeridianX(metrics: WheelStageMetrics): number {
  return metrics.cx + metrics.rx;
}

/** ~120s per full revolution. */
export const WHEEL_AMBIENT_PERIOD_MS = 120_000;