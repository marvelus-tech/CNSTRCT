export const CONSTRUCTING_QUEUE_HOLD_MS = 1200;
export const CONSTRUCTING_QUEUE_TRANSITION_MS = 400;
export const CONSTRUCTING_QUEUE_HOLD_REDUCED_MS = 1800;
export const CONSTRUCTING_QUEUE_TRANSITION_REDUCED_MS = 300;

export { readPrefersReducedMotion } from "@/lib/triage-matching-splash-timing";

export function constructingQueueHoldMs(prefersReducedMotion: boolean): number {
  return prefersReducedMotion ? CONSTRUCTING_QUEUE_HOLD_REDUCED_MS : CONSTRUCTING_QUEUE_HOLD_MS;
}

export function constructingQueueTransitionMs(prefersReducedMotion: boolean): number {
  return prefersReducedMotion ? CONSTRUCTING_QUEUE_TRANSITION_REDUCED_MS : CONSTRUCTING_QUEUE_TRANSITION_MS;
}

export function nextConstructingQueueIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return (index + 1) % length;
}