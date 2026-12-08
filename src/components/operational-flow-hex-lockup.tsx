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

        {/*
          Centered shrink-wrapped row. The slot is the widest full label plus
          the caret, at the title size, so a typed prefix cannot widen the row
          and slide the computer.
        */}
        <div className="operational-flow-lockup__label-wrap min-h-[2.75rem] w-max shrink-0 text-left text-xl font-semibold tracking-tight text-foreground md:text-2xl">
          <div className="grid">
            {steps.map((step) => (
              <span
                key={step.id}
                className="operational-flow-lockup__label-sizer col-start-1 row-start-1 whitespace-nowrap"
                aria-hidden
              >
                {step.label}
                <span className="operational-flow-lockup__caret">|</span>
              </span>
            ))}
            <p
              className={cn(
                "operational-flow-lockup__label col-start-1 row-start-1 m-0 whitespace-nowrap",
                reducedMotion && "operational-flow-lockup__label--reduced-crossfade",
              )}
              key={reducedMotion ? `${stepIndex}-${announcedLabel}` : undefined}
            >
              <span className="operational-flow-lockup__typed" aria-hidden>
                {visibleText}
              </span>
              {showCaret ? (
                <span className="operational-flow-lockup__caret" aria-hidden>
                  |
                </span>
              ) : null}
            </p>
          </div>
          <span className="sr-only" aria-live="polite">
            {announcedLabel}
          </span>
        </div>
      </div>
    </div>
  );
}