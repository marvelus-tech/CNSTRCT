"use client";

import { useEffect, useState } from "react";
import { readPrefersReducedMotion } from "@/lib/triage-matching-splash-timing";

export const TYPEWRITER_TYPE_MS = 50;
export const TYPEWRITER_HOLD_MS = 1200;
export const TYPEWRITER_DELETE_MS = 30;
export const TYPEWRITER_REDUCED_CYCLE_MS = 3000;

export type TypewriterPhase = "typing" | "holding" | "deleting";

function nextIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return (index + 1) % length;
}

export type UseTypewriterCycleResult = {
  stepIndex: number;
  visibleText: string;
  /** Full label for aria-live; updates when a phrase is complete (hold), not per keystroke. */
  announcedLabel: string;
  showCaret: boolean;
  reducedMotion: boolean;
};

export function useTypewriterCycle(
  labels: readonly string[],
  options?: { paused?: boolean },
): UseTypewriterCycleResult {
  const paused = options?.paused ?? false;
  const [stepIndex, setStepIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [phase, setPhase] = useState<TypewriterPhase>("typing");
  const [announcedLabel, setAnnouncedLabel] = useState(labels[0] ?? "");
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" ? readPrefersReducedMotion() : false,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || labels.length === 0) return undefined;

    let cancelled = false;
    const timeouts: number[] = [];

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timeouts.push(id);
    };

    if (reducedMotion) {
      setCharIndex(0);
      setPhase("holding");
      const label = labels[stepIndex] ?? "";
      setAnnouncedLabel(label);

      schedule(() => {
        setStepIndex((i) => nextIndex(i, labels.length));
      }, TYPEWRITER_REDUCED_CYCLE_MS);

      return () => {
        cancelled = true;
        for (const id of timeouts) window.clearTimeout(id);
      };
    }

    const label = labels[stepIndex] ?? "";

    if (phase === "typing") {
      if (charIndex < label.length) {
        schedule(() => setCharIndex((c) => c + 1), TYPEWRITER_TYPE_MS);
      } else {
        schedule(() => {
          setPhase("holding");
          setAnnouncedLabel(label);
        }, 0);
      }
    } else if (phase === "holding") {
      schedule(() => setPhase("deleting"), TYPEWRITER_HOLD_MS);
    } else if (phase === "deleting") {
      if (charIndex > 0) {
        schedule(() => setCharIndex((c) => c - 1), TYPEWRITER_DELETE_MS);
      } else {
        schedule(() => {
          const next = nextIndex(stepIndex, labels.length);
          setStepIndex(next);
          setPhase("typing");
        }, 0);
      }
    }

    return () => {
      cancelled = true;
      for (const id of timeouts) window.clearTimeout(id);
    };
  }, [paused, labels, stepIndex, charIndex, phase, reducedMotion]);

  useEffect(() => {
    if (reducedMotion && labels.length > 0) {
      const label = labels[stepIndex] ?? "";
      setAnnouncedLabel(label);
    }
  }, [reducedMotion, stepIndex, labels]);

  const label = labels[stepIndex] ?? "";
  const visibleText = reducedMotion ? label : label.slice(0, charIndex);
  const showCaret = !reducedMotion && !paused;

  return {
    stepIndex,
    visibleText,
    announcedLabel,
    showCaret,
    reducedMotion,
  };
}