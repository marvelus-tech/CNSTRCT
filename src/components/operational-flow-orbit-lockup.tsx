"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LandingComputerMark } from "@/components/landing-computer-mark";
import { useTypewriterCycle } from "@/hooks/use-typewriter-cycle";
import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import { positionOnEllipse } from "@/lib/connectors-orbit-math";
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

/** θ=π sits behind the left-offset hub; leave a 60° wedge empty there. */
function ringThetaForIndex(index: number, count: number): number {
  const gapRadians = Math.PI / 3;
  const arc = Math.PI * 2 - gapRadians;
  const start = Math.PI + gapRadians / 2;
  return start + (index / count) * arc;
}

function useMobileOrbitSparse(): boolean {
  const [sparse, setSparse] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const sync = () => setSparse(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return sparse;
}

function mobileRingIndices(ring: readonly string[], focalIndex: number): number[] {
  const picked = new Set<number>();
  for (let i = 0; i < ring.length; i++) {
    if (i % 2 === 0) picked.add(i);
  }
  if (focalIndex >= 0) picked.add(focalIndex);
  return [...picked].sort((a, b) => a - b);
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
  const mobileSparse = useMobileOrbitSparse();

  const count = ring.length;
  const displayIndices = useMemo(() => {
    if (!mobileSparse) return ring.map((_, index) => index);
    return mobileRingIndices(ring, focalIndex);
  }, [ring, mobileSparse, focalIndex]);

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
      <ul className="sr-only">
        {ring.map((ringLabel, i) => (
          <li key={`${i}-${ringLabel}`}>{ringLabel}</li>
        ))}
      </ul>

      <div className="operational-flow-orbit__stage" aria-hidden>
        <div className="operational-flow-orbit__hub">
          <LandingComputerMark
            className="operational-flow-lockup__hex shrink-0"
            screenStops={[stop0, stop1, stop2]}
          />
        </div>

        {displayIndices.map((ringIndex, positionIndex) => {
          const ringLabel = ring[ringIndex]!;
          const theta = ringThetaForIndex(positionIndex, displayIndices.length);
          const radiusScale = mobileSparse ? 1 : ringIndex % 2 === 0 ? 1 : 0.74;
          const { x: unitX, y: unitY } = positionOnEllipse(theta, radiusScale, radiusScale * 0.88);
          const isFocal = ringIndex === focalIndex;
          const distance =
            focalIndex >= 0 ? angularDistance(ringIndex, focalIndex, count) : count / 2;
          const opacity = labelOpacity(distance, count, isFocal);
          const displayText =
            isFocal && visibleText.length > 0 && !reducedMotion ? visibleText : ringLabel;

          return (
            <span
              key={`${ringIndex}-${ringLabel}`}
              data-orbit-tier={mobileSparse ? "sparse" : "full"}
              className={cn(
                "operational-flow-orbit__label",
                isFocal && "operational-flow-orbit__label--focal",
                reducedMotion && "operational-flow-orbit__label--reduced-motion",
              )}
              data-testid={isFocal ? "operational-flow-orbit-focal" : undefined}
              style={{
                ["--orbit-ux" as string]: unitX.toFixed(6),
                ["--orbit-uy" as string]: unitY.toFixed(6),
                opacity,
                zIndex: isFocal ? 3 : opacity > 0.55 ? 2 : 1,
              }}
            >
              {displayText}
            </span>
          );
        })}
      </div>
    </div>
  );
}