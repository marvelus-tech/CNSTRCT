export const WHEEL_SPIN_PERIOD_S = 80;

/** Half-width of the readable right arc from east (degrees). */
export const WHEEL_VISIBLE_ARC_HALF_DEG = 68;

export type WheelStageMetrics = {
  cx: number;
  cy: number;
  hubR: number;
  computerHalf: number;
};

/**
 * Hub radius so anchors up to ±`maxSpokeAngleDeg` stay east of the bezel
 * (first letter clears the computer), with ~`airPx` gap at 3 o'clock.
 */
export function hubRadiusPx(
  computerHalf: number,
  maxSpokeAngleDeg = WHEEL_VISIBLE_ARC_HALF_DEG,
  airPx = 8,
): number {
  const rad = (maxSpokeAngleDeg * Math.PI) / 180;
  return Math.ceil((computerHalf + airPx) / Math.cos(rad));
}

/** Hub geometry from stage size and measured computer mark width (px). */
export function wheelMetricsForStage(
  width: number,
  height: number,
  computerWidthPx: number,
): WheelStageMetrics {
  const cx = width * 0.14;
  const cy = height * 0.5;
  const computerHalf = computerWidthPx / 2;
  const hubR = hubRadiusPx(computerHalf);
  return { cx, cy, hubR, computerHalf };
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

/** World-facing spoke angle (deg) after rotor spin. */
export function spokeWorldDeg(slotIndex: number, count: number, rotorDeg: number): number {
  return wheelSlotRotateDeg(slotIndex, count) + rotorDeg;
}

/** Spoke points into the right semicircle (east half of the plane). */
export function spokeOnRightSide(worldDeg: number): boolean {
  const r = ((worldDeg % 360) + 360) % 360;
  return r <= 90 || r >= 270;
}

export function spokeEastGapPx(metrics: WheelStageMetrics): number {
  return metrics.hubR - metrics.computerHalf;
}

/** Anchor x of spoke inner edge must clear the computer's right edge. */
export function spokeClearsBezel(
  worldDeg: number,
  metrics: WheelStageMetrics,
): boolean {
  const rad = (worldDeg * Math.PI) / 180;
  const anchorX = metrics.cx + metrics.hubR * Math.cos(rad);
  return anchorX >= metrics.cx + metrics.computerHalf - 0.5;
}

/** Opacity for neighbors; 0 hides left hemisphere and out-of-arc spokes. */
export function spokeDisplayOpacity(worldDeg: number, isFocal: boolean): number {
  if (isFocal) return 1;
  if (!spokeOnRightSide(worldDeg)) return 0;

  let r = ((worldDeg % 360) + 360) % 360;
  if (r > 180) r = 360 - r;
  if (r > WHEEL_VISIBLE_ARC_HALF_DEG + 2) return 0;

  if (r <= 12) return 0.72;
  if (r <= 28) return 0.48;
  if (r <= 45) return 0.32;
  return 0.22;
}

/** Index of the spoke whose world angle is closest to east (θ = 0°) for rotor angle `rotorDeg`. */
export function wheelEastSlotIndex(rotorDeg: number, count: number): number {
  if (count <= 0) return 0;
  const step = 360 / count;
  const r = ((rotorDeg % 360) + 360) % 360;
  const raw = Math.round(-r / step);
  return ((raw % count) + count) % count;
}

export function focalMeridianX(metrics: WheelStageMetrics): number {
  return metrics.cx + metrics.hubR;
}