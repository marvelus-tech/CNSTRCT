"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { LandingComputerMark } from "@/components/landing-computer-mark";
import { useTypewriterCycle } from "@/hooks/use-typewriter-cycle";
import type { OperationalFlowStep } from "@/lib/landing-operational-flow";
import { LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE } from "@/lib/landing-operational-flow";
import {
  spokeClearsBezel,
  spokeDisplayOpacity,
  spokeOnRightSide,
  spokeWorldDeg,
  wheelEastSlotIndex,
  wheelMetricsForStage,
  wheelSlotRotateDeg,
} from "@/lib/landing-wheel-math";
import { cn } from "@/lib/utils";

const COMPUTER_WIDTH_REM = { mobile: 5.75, desktop: 7.25 } as const;

type OperationalFlowWheelLockupProps = {
  steps: readonly OperationalFlowStep[];
  ring?: readonly string[];
};

function useStageMetrics(rootRef: RefObject<HTMLDivElement | null>) {
  const [metrics, setMetrics] = useState({
    width: 1,
    height: 1,
    computerPx: COMPUTER_WIDTH_REM.desktop * 16,
    mobile: false,
  });

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return undefined;

    const read = () => {
      const rect = node.getBoundingClientRect();
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      const computerPx =
        (mobile ? COMPUTER_WIDTH_REM.mobile : COMPUTER_WIDTH_REM.desktop) * 16;
      setMetrics({
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
        computerPx,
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

function readRotorDeg(el: HTMLDivElement): number {
  const t = getComputedStyle(el).transform;
  if (!t || t === "none") return 0;
  const m = t.match(/^matrix\((.+)\)$/);
  if (m) {
    const [a, b] = m[1]!.split(",").map((v) => Number.parseFloat(v.trim()));
    return (Math.atan2(b, a) * 180) / Math.PI;
  }
  const r = t.match(/rotate\(([-\d.]+)deg\)/);
  return r ? Number.parseFloat(r[1]!) : 0;
}

export function OperationalFlowWheelLockup({
  steps,
  ring = LANDING_BOT_ACTIVITY_RING_WHEEL_DENSE,
}: OperationalFlowWheelLockupProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spinFieldRef = useRef<HTMLDivElement>(null);
  const rotorRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [eastIndex, setEastIndex] = useState(0);
  const [rotorDeg, setRotorDeg] = useState(0);
  const [clippedSlots, setClippedSlots] = useState<ReadonlySet<number>>(() => new Set());

  const labels = useMemo(() => steps.map((s) => s.label), [steps]);
  const stage = useStageMetrics(rootRef);
  const count = ring.length;

  const wheel = useMemo(
    () =>
      wheelMetricsForStage(stage.width, stage.height, stage.computerPx, stage.mobile),
    [stage.width, stage.height, stage.computerPx, stage.mobile],
  );
  const hubOrigin = `${wheel.cx}px ${wheel.cy}px`;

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

  const { stepIndex, visibleText, announcedLabel, showCaret, reducedMotion } =
    useTypewriterCycle(labels, {
      paused: !inView,
    });

  const activeStep = steps[stepIndex] ?? steps[0]!;
  const [stop0, stop1, stop2] = activeStep.gradientStops;
  const crtLine = reducedMotion ? activeStep.label : visibleText;

  useEffect(() => {
    if (reducedMotion) {
      setEastIndex(0);
      setRotorDeg(0);
      return undefined;
    }
    if (!inView) return undefined;

    let raf = 0;

    const tick = () => {
      const el = rotorRef.current;
      if (el) {
        const deg = readRotorDeg(el);
        setRotorDeg(deg);
        const next = wheelEastSlotIndex(deg, count);
        setEastIndex((prev) => (prev === next ? prev : next));
      }

      const field = spinFieldRef.current;
      if (field) {
        const fieldRect = field.getBoundingClientRect();
        const padY = fieldRect.height * 0.06;
        const yMin = fieldRect.top + padY;
        const yMax = fieldRect.bottom - padY;
        const nextClipped = new Set<number>();
        field.querySelectorAll<HTMLElement>("[data-wheel-slot]").forEach((node) => {
          const slot = Number.parseInt(node.dataset.wheelSlot ?? "", 10);
          if (Number.isNaN(slot)) return;
          const r = node.getBoundingClientRect();
          if (r.top < yMin - 1 || r.bottom > yMax + 1) nextClipped.add(slot);
        });
        setClippedSlots((prev) => {
          if (prev.size === nextClipped.size && [...prev].every((s) => nextClipped.has(s))) {
            return prev;
          }
          return nextClipped;
        });
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, inView, count]);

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
        <div ref={spinFieldRef} className="operational-flow-wheel__spin-field">
          <div
            ref={rotorRef}
            className={cn(
              "operational-flow-wheel__rotor",
              !reducedMotion && "operational-flow-wheel__rotor--spin",
            )}
            data-testid="operational-flow-wheel-rotor"
            style={{
              transformOrigin: hubOrigin,
              ...(reducedMotion ? { transform: "rotate(0deg)" } : {}),
            }}
          >
            {ring.map((ringLabel, ringIndex) => {
              const isEast = ringIndex === eastIndex;
              const worldDeg = spokeWorldDeg(ringIndex, count, rotorDeg);
              const onRight = spokeOnRightSide(worldDeg) && spokeClearsBezel(worldDeg, wheel);
              const faded = spokeDisplayOpacity(worldDeg, isEast);
              const opacity =
                onRight && !clippedSlots.has(ringIndex) && faded > 0 ? faded : 0;

              return (
                <span
                  key={`${ringIndex}-${ringLabel}`}
                  data-wheel-slot={ringIndex}
                  className={cn(
                    "operational-flow-wheel__label",
                    isEast && "operational-flow-wheel__label--focal",
                  )}
                  data-testid={isEast ? "operational-flow-wheel-focal" : undefined}
                  style={{
                    left: wheel.cx,
                    top: wheel.cy,
                    transformOrigin: "0 50%",
                    transform: `rotate(${wheelSlotRotateDeg(ringIndex, count)}deg) translateX(${wheel.hubR}px) translateY(-50%)`,
                    opacity,
                    visibility: opacity === 0 ? "hidden" : "visible",
                  }}
                >
                  {ringLabel}
                </span>
              );
            })}
          </div>
        </div>

        <div
          className="operational-flow-wheel__hub"
          style={{ left: wheel.cx, top: wheel.cy }}
        >
          <LandingComputerMark
            className="operational-flow-lockup__hex shrink-0"
            screenStops={[stop0, stop1, stop2]}
            crtLine={crtLine}
            crtShowCaret={!reducedMotion && showCaret}
          />
        </div>
      </div>
    </div>
  );
}