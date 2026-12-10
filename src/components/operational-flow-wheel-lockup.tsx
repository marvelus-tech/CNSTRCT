"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { LandingComputerMark } from "@/components/landing-computer-mark";
import { useTypewriterCycle } from "@/hooks/use-typewriter-cycle";
import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import {
  LANDING_BOT_ACTIVITY_RING,
  ringIndexForAcquisitionLabel,
} from "@/lib/landing-operational-flow";
import {
  labelTransform,
  opacityAtTheta,
  spinForFocalIndex,
  spinTowardTarget,
  thetaForIndex,
  WHEEL_AMBIENT_PERIOD_MS,
  wheelMetricsForStage,
} from "@/lib/landing-wheel-math";
import { cn } from "@/lib/utils";

type OperationalFlowWheelLockupProps = {
  steps: readonly OperationalFlowStep[];
  ring?: readonly string[];
};

function useStageMetrics(rootRef: RefObject<HTMLDivElement | null>) {
  const [metrics, setMetrics] = useState({
    width: 1,
    height: 1,
    mobile: true,
  });

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;

    const read = () => {
      const rect = node.getBoundingClientRect();
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      setMetrics({
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
        mobile,
      });
    };

    read();
    const ro = new ResizeObserver(read);
    ro.observe(node);
    const media = window.matchMedia("(max-width: 767px)");
    media.addEventListener("change", read);
    window.addEventListener("resize", read);

    return () => {
      ro.disconnect();
      media.removeEventListener("change", read);
      window.removeEventListener("resize", read);
    };
  }, [rootRef]);

  return metrics;
}

export function OperationalFlowWheelLockup({
  steps,
  ring = LANDING_BOT_ACTIVITY_RING,
}: OperationalFlowWheelLockupProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [focalSpinRad, setFocalSpinRad] = useState(() =>
    spinForFocalIndex(0, ring.length),
  );
  const [ambientSpinRad, setAmbientSpinRad] = useState(0);

  const labels = useMemo(() => steps.map((s) => s.label), [steps]);
  const stage = useStageMetrics(rootRef);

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

  const wheel = useMemo(
    () => wheelMetricsForStage(stage.width, stage.height, stage.mobile),
    [stage.width, stage.height, stage.mobile],
  );

  useEffect(() => {
    if (focalIndex < 0) return;
    const target = spinForFocalIndex(focalIndex, count);
    setFocalSpinRad((prev) => spinTowardTarget(prev, target));
  }, [focalIndex, count]);

  useEffect(() => {
    if (reducedMotion || !inView) return undefined;

    let raf = 0;
    let last = performance.now();
    const omega = (Math.PI * 2) / WHEEL_AMBIENT_PERIOD_MS;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setAmbientSpinRad((a) => a + omega * dt);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, inView]);

  const ambientRad = reducedMotion ? 0 : ambientSpinRad;
  const totalSpinRad = focalSpinRad + ambientRad;
  const origin = `${wheel.cx}px ${wheel.cy}px`;

  return (
    <div
      ref={rootRef}
      className="operational-flow-wheel"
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

      <div className="operational-flow-wheel__stage" aria-hidden>
        <div className="operational-flow-wheel__viewport">
        <div
          className="operational-flow-wheel__rotor-ambient"
          style={{
            transform: `rotate(${ambientRad}rad)`,
            transformOrigin: origin,
          }}
        >
          <div
            className={cn(
              "operational-flow-wheel__rotor",
              !reducedMotion && "operational-flow-wheel__rotor--step",
            )}
            data-testid="operational-flow-wheel-rotor"
            style={{
              transform: `rotate(${focalSpinRad}rad)`,
              transformOrigin: origin,
            }}
          >
            {ring.map((ringLabel, ringIndex) => {
              const thetaSlot = thetaForIndex(ringIndex, count);
              const thetaDisplay = thetaSlot + totalSpinRad;
              const { x, y, rotDeg } = labelTransform(
                wheel.cx,
                wheel.cy,
                wheel.rx,
                wheel.ry,
                thetaSlot,
                totalSpinRad,
              );
              const isFocal = ringIndex === focalIndex;
              const opacity = opacityAtTheta(thetaDisplay);
              const displayText =
                isFocal && visibleText.length > 0 && !reducedMotion ? visibleText : ringLabel;

              return (
                <span
                  key={`${ringIndex}-${ringLabel}`}
                  className={cn(
                    "operational-flow-wheel__label",
                    isFocal && "operational-flow-wheel__label--focal",
                  )}
                  data-testid={isFocal ? "operational-flow-wheel-focal" : undefined}
                  style={{
                    transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rotDeg}deg)`,
                    opacity: isFocal ? 1 : opacity,
                    zIndex: isFocal ? 3 : opacity > 0.45 ? 2 : 1,
                  }}
                >
                  {displayText}
                </span>
              );
            })}
          </div>
        </div>
        </div>

        <div
          className="operational-flow-wheel__hub"
          style={{ left: wheel.cx, top: wheel.cy }}
        >
          <LandingComputerMark
            className="operational-flow-lockup__hex shrink-0"
            screenStops={[stop0, stop1, stop2]}
          />
        </div>
      </div>
    </div>
  );
}