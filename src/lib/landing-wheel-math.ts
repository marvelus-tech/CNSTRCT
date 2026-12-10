export const WHEEL_SPIN_PERIOD_S = 80;

export type WheelStageMetrics = {
  cx: number;
  cy: number;
  hubR: number;
};

/** Hub center and spoke radius (first letter sits hubR px from center). */
export function wheelMetricsForStage(
  width: number,
  height: number,
  _mobile?: boolean,
): WheelStageMetrics {
  const cx = width * 0.17;
  const cy = height * 0.5;
  const hubR = Math.max(34, width * 0.095);
  return { cx, cy, hubR };
}

/** Spoke angle in degrees; slot 0 = 3 o'clock (east). */
export function wheelSlotRotateDeg(index: number, count: number): number {
  if (count <= 0) return 0;
  const i = ((index % count) + count) % count;
  return (i * 360) / count;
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