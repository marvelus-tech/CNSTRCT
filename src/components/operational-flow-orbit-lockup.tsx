"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LandingComputerMark } from "@/components/landing-computer-mark";
import { useTypewriterCycle } from "@/hooks/use-typewriter-cycle";
import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import {
  LANDING_BOT_ACTIVITY_RING,
  ringIndexForAcquisitionLabel,
} from "@/lib/landing-operational-flow";
import { cn } from "@/lib/utils";

type OperationalFlowOrbitLockupProps = {
  steps: readonly OperationalFlowStep[];
  ring?: readonly string[];
};

function angularDistance(a: number, b: number, total: number): number {
  const raw = Math.abs(a - b);
  return Math.min(raw, total - raw);
}

function labelOpacity(distance: number, total: number, isFocal: boolean): number {
  if (isFocal) return 1;
  const maxDist = total / 2;
  const t = distance / maxDist;
  const faded = 0.08 + 0.92 * Math.pow(Math.cos((t * Math.PI) / 2), 2);
  return Math.max(0.12, faded);
}

export function OperationalFlowOrbitLockup({
  steps,
  ring = LANDING_BOT_ACTIVITY_RING,
}: OperationalFlowOrbitLockupProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  const labels = useMemo(() => steps.map((s) => s.label), [steps]);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry?.isIntersecting ?? true);
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { stepIndex, visibleText, announcedLabel, reducedMotion } = useTypewriterCycle(labels, {
    paused: !inView,
  });

  const activeStep = steps[stepIndex] ?? steps[0]!;
  const [stop0, stop1, stop2] = activeStep.gradientStops;
  const focalIndex = ringIndexForAcquisitionLabel(activeStep.label, ring);

  const count = ring.length;

  return (
    <div
      ref={rootRef}
      className="operational-flow-orbit"
      data-testid="operational-flow-lockup"
      aria-label="Animated example acquisition flow"
    >
      <ol className="sr-only">
        {steps.map((step, i) => (
          <li key={step.id}>
            {i + 1}. {step.label}. {step.hint}
          </li>
        ))}
      </ol>
      <span className="sr-only" aria-live="polite">
        {announcedLabel}
      </span>

      <div className="operational-flow-orbit__grid">
        <div className="operational-flow-orbit__computer">
          <LandingComputerMark
            className="operational-flow-lockup__hex shrink-0"
            screenStops={[stop0, stop1, stop2]}
          />
        </div>

        <div className="operational-flow-orbit__stage" aria-hidden>
          {ring.map((ringLabel, index) => {
            const angle = (index / count) * 360 - 90;
            const isFocal = index === focalIndex;
            const distance = focalIndex >= 0 ? angularDistance(index, focalIndex, count) : count / 2;
            const opacity = labelOpacity(distance, count, isFocal);
            const displayText =
              isFocal && visibleText.length > 0 && !reducedMotion ? visibleText : ringLabel;

            return (
              <span
                key={`${index}-${ringLabel}`}
                className={cn(
                  "operational-flow-orbit__label",
                  isFocal && "operational-flow-orbit__label--focal",
                  reducedMotion && "operational-flow-orbit__label--reduced-motion",
                )}
                data-testid={isFocal ? "operational-flow-orbit-focal" : undefined}
                style={{
                  ["--orbit-angle" as string]: `${angle}deg`,
                  opacity,
                }}
              >
                {displayText}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}