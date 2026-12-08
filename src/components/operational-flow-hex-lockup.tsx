"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LandingComputerMark } from "@/components/landing-computer-mark";
import { useTypewriterCycle } from "@/hooks/use-typewriter-cycle";
import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import { cn } from "@/lib/utils";

type OperationalFlowHexLockupProps = {
  steps: readonly OperationalFlowStep[];
};

export function OperationalFlowHexLockup({ steps }: OperationalFlowHexLockupProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  const labels = useMemo(() => steps.map((s) => s.label), [steps]);
  const labelMinCh = useMemo(
    () => Math.max(...steps.map((s) => s.label.length), 1),
    [steps],
  );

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

  const { stepIndex, visibleText, announcedLabel, showCaret, reducedMotion } = useTypewriterCycle(
    labels,
    { paused: !inView },
  );

  const activeStep = steps[stepIndex] ?? steps[0]!;
  const [stop0, stop1, stop2] = activeStep.gradientStops;

  return (
    <div className="flex w-full justify-center">
      <div
        ref={rootRef}
        className="operational-flow-lockup inline-flex w-fit max-w-full items-center gap-3 md:gap-4"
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

        <LandingComputerMark
          className="operational-flow-lockup__hex shrink-0"
          screenStops={[stop0, stop1, stop2]}
        />

        <div
          className="operational-flow-lockup__label-wrap min-h-[2.75rem] min-w-0 shrink text-left"
          style={{ minWidth: `${labelMinCh}ch` }}
        >
          <p
            className={cn(
              "operational-flow-lockup__label m-0 text-xl font-semibold tracking-tight text-foreground md:text-2xl",
              reducedMotion && "operational-flow-lockup__label--reduced-crossfade",
            )}
            key={reducedMotion ? `${stepIndex}-${announcedLabel}` : undefined}
          >
            <span aria-hidden>{visibleText}</span>
            {showCaret ? (
              <span className="operational-flow-lockup__caret" aria-hidden>
                |
              </span>
            ) : null}
          </p>
          <span className="sr-only" aria-live="polite">
            {announcedLabel}
          </span>
        </div>
      </div>
    </div>
  );
}