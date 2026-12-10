export const WHEEL_SPIN_PERIOD_S = 80;

export type WheelStageMetrics = {
  cx: number;
  cy: number;
  /** Inner edge of spokes: just outside the computer bezel. */
  hubR: number;
  /** Clip spin field to the right of the computer (px from stage left). */
  clipLeft: number;
};

/** Hub geometry from stage size and measured computer mark width (px). */
export function wheelMetricsForStage(
  width: number,
  height: number,
  computerWidthPx: number,
): WheelStageMetrics {
  const cx = width * 0.14;
  const cy = height * 0.5;
  const computerHalf = computerWidthPx / 2;
  const hubR = computerHalf + 8;
  const clipLeft = cx + computerHalf;
  return { cx, cy, hubR, clipLeft };
}

/** Spoke angle in degrees; slot 0 = 3 o'clock (east). */
export function wheelSlotRotateDeg(index: number, count: number): number {
  if (count <= 0) return 0;
  const i = ((index % count) + count) % count;
  return (i * 360) / count;
}

export function wheelSlotStepDeg(count: number): number {
  return count > 0 ? 360 / count : 0;
}

/** Index of the spoke whose world angle is closest to east (θ = 0°) for rotor angle `rotorDeg`. */
export function wheelEastSlotIndex(rotorDeg: number, count: number): number {
  if (count <= 0) return 0;
  const step = 360 / count;
  const r = ((rotorDeg % 360) + 360) % 360;
  const raw = Math.round(-r / step);
  return ((raw % count) + count) % count;
}

/** Inline anchor `(left, top)` for hub-centered spokes (padding-left = hubR). */
export function wheelHubAnchor(metrics: WheelStageMetrics): { left: number; top: number } {
  return { left: metrics.cx, top: metrics.cy };
}

export function focalMeridianX(metrics: WheelStageMetrics): number {
  return metrics.cx + metrics.hubR;
}