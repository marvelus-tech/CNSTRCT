export const WHEEL_SPIN_PERIOD_S = 80;

export const WHEEL_EAST_AIR_PX_DESKTOP = 78;
export const WHEEL_EAST_AIR_PX_MOBILE = 46;

/** Half-width of the readable right arc from east (degrees). */
export const WHEEL_VISIBLE_ARC_HALF_DEG = 58;

export type WheelStageMetrics = {
  cx: number;
  cy: number;
  hubR: number;
  computerHalf: number;
  eastAirPx: number;
};

export function wheelEastAirPx(mobile: boolean): number {
  return mobile ? WHEEL_EAST_AIR_PX_MOBILE : WHEEL_EAST_AIR_PX_DESKTOP;
}

/** Hub radius: east air past bezel; steep spokes hide via `spokeClearsBezel`. */
export function hubRadiusPx(computerHalf: number, airPx: number): number {
  return computerHalf + airPx;
}

/** Hub geometry from stage size and measured computer mark width (px). */
export function wheelMetricsForStage(
  width: number,
  height: number,
  computerWidthPx: number,
  mobile = false,
): WheelStageMetrics {
  const cx = width * 0.14;
  const cy = height * 0.5;
  const computerHalf = computerWidthPx / 2;
  const eastAirPx = wheelEastAirPx(mobile);
  const hubR = hubRadiusPx(computerHalf, eastAirPx);
  return { cx, cy, hubR, computerHalf, eastAirPx };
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
  return metrics.eastAirPx;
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
  if (r > WHEEL_VISIBLE_ARC_HALF_DEG) return 0;

  if (r <= 10) return 0.78;
  if (r <= 22) return 0.58;
  if (r <= 36) return 0.4;
  if (r <= 50) return 0.28;
  return 0.2;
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