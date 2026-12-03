"use client";

import { useEffect, useState } from "react";
import { GradientHexMark } from "@/components/gradient-hex-mark";
import {
  constructingQueueHoldMs,
  constructingQueueTransitionMs,
  nextConstructingQueueIndex,
  readPrefersReducedMotion,
} from "@/lib/constructing-queue-timing";
import { cn } from "@/lib/utils";

type QueuePhase = "enter" | "hold" | "exit";

function ConstructingQueueCarousel({
  labels,
  paused,
  activeIndex,
}: {
  labels: readonly string[];
  paused?: boolean;
  /** When set, follow provision step index instead of timed carousel. */
  activeIndex?: number;
}) {
  const followProgress = activeIndex !== undefined;
  const [index, setIndex] = useState(activeIndex ?? 0);
  const [phase, setPhase] = useState<QueuePhase>("enter");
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
    if (!followProgress || activeIndex === undefined) return;
    if (activeIndex === index) return;

    let cancelled = false;
    const transitionMs = constructingQueueTransitionMs(reducedMotion);
    const timeouts: number[] = [];

    if (reducedMotion) {
      setIndex(activeIndex);
      setPhase("hold");
      return;
    }

    setPhase("exit");
    timeouts.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setIndex(activeIndex);
        setPhase("enter");
        timeouts.push(
          window.setTimeout(() => {
            if (cancelled) return;
            setPhase("hold");
          }, transitionMs),
        );
      }, transitionMs),
    );

    return () => {
      cancelled = true;
      for (const id of timeouts) window.clearTimeout(id);
    };
  }, [activeIndex, followProgress, index, reducedMotion]);

  useEffect(() => {
    if (followProgress || paused || labels.length === 0) return undefined;

    let cancelled = false;
    const timeouts: number[] = [];

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timeouts.push(id);
    };

    const holdMs = constructingQueueHoldMs(reducedMotion);
    const transitionMs = constructingQueueTransitionMs(reducedMotion);

    const afterHold = () => {
      if (reducedMotion) {
        setIndex((current) => nextConstructingQueueIndex(current, labels.length));
        setPhase("enter");
        schedule(afterHold, holdMs);
        return;
      }
      setPhase("exit");
      schedule(() => {
        setIndex((current) => nextConstructingQueueIndex(current, labels.length));
        setPhase("enter");
        schedule(() => {
          setPhase("hold");
          schedule(afterHold, holdMs);
        }, transitionMs);
      }, transitionMs);
    };

    schedule(() => {
      setPhase("hold");
      schedule(afterHold, holdMs);
    }, transitionMs);

    return () => {
      cancelled = true;
      for (const id of timeouts) window.clearTimeout(id);
    };
  }, [followProgress, paused, labels.length, reducedMotion]);

  if (labels.length === 0) return null;

  const resolvedIndex = followProgress ? index : index;
  const label = labels[resolvedIndex] ?? labels[0]!;

  const phaseClass =
    phase === "enter"
      ? reducedMotion
        ? "constructing-queue-label--active constructing-queue-label--reduced-crossfade"
        : "constructing-queue-label--enter"
      : phase === "exit"
        ? "constructing-queue-label--exit"
        : "constructing-queue-label--active";

  return (
    <div className="constructing-queue-slot" aria-live="polite">
      <p key={reducedMotion ? `${resolvedIndex}-${phase}` : undefined} className={cn("constructing-queue-label", phaseClass)}>
        {label}
      </p>
    </div>
  );
}

export function ConstructingQueueSplash({
  labels,
  paused,
  activeIndex,
  orgoSubstep,
}: {
  labels: readonly string[];
  paused?: boolean;
  activeIndex?: number;
  orgoSubstep?: string;
}) {
  return (
    <div
      role="status"
      className="constructing-queue-lockup mx-auto mt-12 flex w-full max-w-xl flex-col items-center gap-4"
    >
      <GradientHexMark gradientIdPrefix="constructing-hex-gradient" />
      <ConstructingQueueCarousel labels={labels} paused={paused} activeIndex={activeIndex} />
      {orgoSubstep ? <p className="text-sm text-muted">{orgoSubstep}</p> : null}
    </div>
  );
}