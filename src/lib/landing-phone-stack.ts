/** SVG / CSS viewBox width for the landing phone outline. */
export const LANDING_PHONE_VIEWBOX_W = 220;

/**
 * Max viewBox height (desktop gap). Keep in sync with globals.css `--phone-crop-h` formula.
 * Max of desktop/mobile crops in globals.css (`--phone-crop-h` 268 / 256).
 */
export const LANDING_PHONE_VIEWBOX_H = 268;

export const LANDING_PHONE_STACK_STAGGER_MS = 500;
export const LANDING_PHONE_STACK_CYCLE_HOLD_MS = 4_000;
export const LANDING_PHONE_STACK_EXIT_MS = 400;
export const LANDING_PHONE_STACK_SLOT_COUNT = 3;

export type LandingPhoneSlotMotion = "hidden" | "enter" | "idle" | "exit" | "shift";

export type LandingPhoneSlotIndex = 0 | 1 | 2;

export function modIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

/** How many cards are visible during bootstrap (0–3). */
export function bootstrapVisibleCount(nextFeedIndex: number): number {
  return Math.min(LANDING_PHONE_STACK_SLOT_COUNT, Math.max(0, nextFeedIndex));
}

/**
 * Maps feed cursor to visible notifications in slots (top → bottom).
 * `nextFeedIndex` is the count of notifications revealed so far (also the next id to show at bottom after a full stack).
 */
export function slotNotificationIndices(
  nextFeedIndex: number,
  length: number,
): Array<{ slot: LandingPhoneSlotIndex; notificationIndex: number }> {
  const count = bootstrapVisibleCount(nextFeedIndex);
  if (length <= 0 || count === 0) return [];

  const out: Array<{ slot: LandingPhoneSlotIndex; notificationIndex: number }> = [];
  for (let slot = 0; slot < count; slot += 1) {
    const notificationIndex = modIndex(nextFeedIndex - count + slot, length);
    out.push({ slot: slot as LandingPhoneSlotIndex, notificationIndex });
  }
  return out;
}

/** After a full stack cycle, the feed cursor advances by one. */
export function nextFeedIndexAfterCycle(current: number, length: number): number {
  if (length <= 0) return 0;
  return current + 1;
}

export function stackIsFull(nextFeedIndex: number): boolean {
  return nextFeedIndex >= LANDING_PHONE_STACK_SLOT_COUNT;
}