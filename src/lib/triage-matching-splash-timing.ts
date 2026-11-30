export const TRIAGE_MATCHING_SPLASH_MS = 2500;
export const TRIAGE_MATCHING_SPLASH_REDUCED_MS = 400;

export function triageMatchingSplashDelayMs(prefersReducedMotion: boolean): number {
  return prefersReducedMotion ? TRIAGE_MATCHING_SPLASH_REDUCED_MS : TRIAGE_MATCHING_SPLASH_MS;
}

export function readPrefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}