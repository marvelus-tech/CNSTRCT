"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type LookBias = "left" | "right" | "up";
type ExpressionMode = "normal" | "wide" | "squint" | "focus" | "tilt";

export type GrokBotTone = "orange" | "green" | "purple" | "gray-dark" | "gray-mid";

export const GROK_BOT_TONES = ["orange", "green", "purple", "gray-dark", "gray-mid"] as const satisfies readonly GrokBotTone[];

/** Shared pill tilt — ~28° clockwise from vertical (authoritative ref). */
export const GROK_EYE_TILT_DEG = 28;

/** Resting pill geometry in viewBox 0–100; per-pill width and height (asymmetric). */
export const GROK_EYE_REST = {
  /** Screen-left: shorter, higher, nearer top-left rim. */
  outer: { cx: 20, cy: 34, width: 8, height: 15 },
  /** Screen-right: ~1.5× taller, lower, more interior. */
  inner: { cx: 32, cy: 38, width: 8, height: 23 },
} as const;

export type GrokEyePillKey = keyof typeof GROK_EYE_REST;

export type GrokEyeSlotBounds = {
  cx: number;
  cy: number;
  width: number;
  height: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

export type GrokEyeBounds = {
  outer: GrokEyeSlotBounds;
  inner: GrokEyeSlotBounds;
  tiltDeg: number;
  minDiscEdgeInset: number;
  outerLeftRimInset: number;
  outerTopRimInset: number;
};

function circleLeftChordX(y: number): number {
  const dy = y - 50;
  const inner = 50 * 50 - dy * dy;
  if (inner <= 0) return 50;
  return 50 - Math.sqrt(inner);
}

function discEdgeInsetAt(x: number, y: number): number {
  return 50 - Math.hypot(x - 50, y - 50);
}

function pillCornerPoints(
  pill: (typeof GROK_EYE_REST)[GrokEyePillKey],
  height: number,
  tiltDeg: number,
): [number, number][] {
  const tiltRad = (tiltDeg * Math.PI) / 180;
  const cos = Math.cos(tiltRad);
  const sin = Math.sin(tiltRad);
  const w = pill.width;
  const h = height;
  return [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([lx, ly]) => [pill.cx + lx * cos + ly * sin, pill.cy - lx * sin + ly * cos] as [number, number]);
}

function boundsFor(
  pill: (typeof GROK_EYE_REST)[GrokEyePillKey],
  height: number,
  tiltDeg: number,
): GrokEyeSlotBounds {
  const corners = pillCornerPoints(pill, height, tiltDeg);
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  return {
    cx: pill.cx,
    cy: pill.cy,
    width: pill.width,
    height,
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

/** Rotated pill AABB for layout tests (disc r=50 at 50,50). */
export function grokEyeBounds(heights?: {
  outer?: number;
  inner?: number;
}): GrokEyeBounds {
  const outerH = heights?.outer ?? GROK_EYE_REST.outer.height;
  const innerH = heights?.inner ?? GROK_EYE_REST.inner.height;
  const outer = boundsFor(GROK_EYE_REST.outer, outerH, GROK_EYE_TILT_DEG);
  const inner = boundsFor(GROK_EYE_REST.inner, innerH, GROK_EYE_TILT_DEG);
  const allCorners = [
    ...pillCornerPoints(GROK_EYE_REST.outer, outerH, GROK_EYE_TILT_DEG),
    ...pillCornerPoints(GROK_EYE_REST.inner, innerH, GROK_EYE_TILT_DEG),
  ];
  const minDiscEdgeInset = Math.min(...allCorners.map(([x, y]) => discEdgeInsetAt(x, y)));
  return {
    outer,
    inner,
    tiltDeg: GROK_EYE_TILT_DEG,
    minDiscEdgeInset,
    outerLeftRimInset: outer.minX - circleLeftChordX(outer.minY),
    outerTopRimInset: outer.minY,
  };
}

type GrokBotFaceProps = {
  size?: number;
  seed: 0 | 1 | 2;
  lookBias: LookBias;
  className?: string;
  /** @deprecated Ignored; kept for call-site compatibility. */
  discClassName?: string;
  /** Spherical body fill: lighter upper-left sheen, darker lower-right rim. */
  tone?: GrokBotTone;
};

const EXPRESSION_MODES: ExpressionMode[] = ["normal", "wide", "squint", "focus", "tilt"];

function toneGradientStops(tone: GrokBotTone): {
  sheen: string;
  base: string;
  rim: string;
  highlight: string;
} {
  switch (tone) {
    case "orange":
      return {
        sheen: "var(--grok-bot-orange-sheen)",
        base: "var(--grok-bot-orange-base)",
        rim: "var(--grok-bot-orange-rim)",
        highlight: "var(--grok-bot-orange-highlight)",
      };
    case "green":
      return {
        sheen: "var(--grok-bot-green-sheen)",
        base: "var(--grok-bot-green-base)",
        rim: "var(--grok-bot-green-rim)",
        highlight: "var(--grok-bot-green-highlight)",
      };
    case "purple":
      return {
        sheen: "var(--grok-bot-purple-sheen)",
        base: "var(--grok-bot-purple-base)",
        rim: "var(--grok-bot-purple-rim)",
        highlight: "var(--grok-bot-purple-highlight)",
      };
    case "gray-mid":
      return {
        sheen: "var(--grok-bot-gray-mid-sheen)",
        base: "var(--grok-bot-gray-mid-base)",
        rim: "var(--grok-bot-gray-mid-rim)",
        highlight: "var(--grok-bot-gray-mid-highlight)",
      };
    case "gray-dark":
    default:
      return {
        sheen: "var(--grok-bot-gray-dark-sheen)",
        base: "var(--grok-bot-gray-dark-base)",
        rim: "var(--grok-bot-gray-dark-rim)",
        highlight: "var(--grok-bot-gray-dark-highlight)",
      };
  }
}

function seededUnit(seed: number, salt: number): number {
  const x = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Resting gaze aligned with authoritative ref; subtle bias only when wander resumes. */
function biasGaze(bias: LookBias): { x: number; y: number } {
  switch (bias) {
    case "left":
      return { x: 0, y: 0 };
    case "right":
      return { x: 0.8, y: 0 };
    case "up":
      return { x: 0, y: -0.8 };
  }
}

function expressionHeightScale(mode: ExpressionMode): number {
  switch (mode) {
    case "wide":
      return 1.12;
    case "squint":
      return 0.58;
    case "focus":
      return 0.92;
    case "tilt":
      return 0.95;
    default:
      return 1;
  }
}

function restingEyeHeights(
  mode: ExpressionMode,
  blinkScale: number,
): { outer: number; inner: number } {
  const scale = expressionHeightScale(mode) * blinkScale;
  return {
    outer: Math.max(1.5, GROK_EYE_REST.outer.height * scale),
    inner: Math.max(1.5, GROK_EYE_REST.inner.height * scale),
  };
}

/** Upper-left capsules: fixed rest pose; gap spreads inner pill slightly for expressions. */
function eyeSlots(gap: number): {
  left: { x: number; y: number };
  right: { x: number; y: number };
} {
  const baseGap = 11;
  const spread = (gap - baseGap) * 0.35;
  return {
    left: { x: GROK_EYE_REST.outer.cx, y: GROK_EYE_REST.outer.cy },
    right: {
      x: GROK_EYE_REST.inner.cx + spread * 0.45,
      y: GROK_EYE_REST.inner.cy,
    },
  };
}

function eyeMetrics(mode: ExpressionMode): { gap: number } {
  switch (mode) {
    case "focus":
      return { gap: 9 };
    case "tilt":
      return { gap: 12 };
    default:
      return { gap: 11 };
  }
}

const PILL_BY_SIDE = {
  left: GROK_EYE_REST.outer,
  right: GROK_EYE_REST.inner,
} as const;

export function GrokBotFace({
  size = 56,
  seed,
  lookBias,
  className,
  tone = "gray-dark",
}: GrokBotFaceProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const inViewRef = useRef(true);
  const timersRef = useRef<number[]>([]);
  const tickRef = useRef<number | null>(null);

  const reactId = useId().replace(/:/g, "");
  const bodyGradientId = `${reactId}-grok-body`;
  const highlightGradientId = `${reactId}-grok-highlight`;
  const rimGradientId = `${reactId}-grok-rim`;
  const shadowFilterId = `${reactId}-grok-shadow`;
  const stops = toneGradientStops(tone);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [expression, setExpression] = useState<ExpressionMode>("normal");
  const [blinkScale, setBlinkScale] = useState(1);
  const [gaze, setGaze] = useState(() => biasGaze(lookBias));
  const [headTilt, setHeadTilt] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry?.isIntersecting ?? true;
      },
      { rootMargin: "48px", threshold: 0.05 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const clearTimers = () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      if (tickRef.current !== null) {
        clearInterval(tickRef.current);
        tickRef.current = null;
      }
    };

    if (reducedMotion) {
      clearTimers();
      setGaze(biasGaze(lookBias));
      setExpression("normal");
      setBlinkScale(1);
      setHeadTilt(0);
      return;
    }

    const scheduleBlink = () => {
      const delay = 2500 + seededUnit(seed, 1) * 3500;
      const handle = window.setTimeout(() => {
        if (!inViewRef.current) {
          scheduleBlink();
          return;
        }
        setBlinkScale(0.06);
        const closeMs = 120 + seededUnit(seed, 2) * 60;
        const reopen = window.setTimeout(() => {
          setBlinkScale(1);
          scheduleBlink();
        }, closeMs);
        timersRef.current.push(reopen);
      }, delay);
      timersRef.current.push(handle);
    };

    let expressionStep = 0;
    const scheduleExpression = () => {
      const delay = 4000 + seededUnit(seed, 3 + expressionStep) * 4000;
      const handle = window.setTimeout(() => {
        if (!inViewRef.current) {
          scheduleExpression();
          return;
        }
        expressionStep += 1;
        const mode =
          EXPRESSION_MODES[
            (expressionStep + seed) % EXPRESSION_MODES.length
          ] ?? "normal";
        setExpression(mode);
        if (mode === "tilt") {
          setHeadTilt(seededUnit(seed, 7) > 0.5 ? 3 : -3);
        } else {
          setHeadTilt(0);
        }
        scheduleExpression();
      }, delay);
      timersRef.current.push(handle);
    };

    setGaze(biasGaze(lookBias));
    /** Wander disabled until asymmetric overlay QA passes (see grok-bot-eye-handoff.md). */

    scheduleBlink();
    scheduleExpression();

    return clearTimers;
  }, [reducedMotion, seed, lookBias]);

  const { gap } = eyeMetrics(expression);
  const pillHeights = restingEyeHeights(expression, blinkScale);
  const slots = eyeSlots(gap);
  const bodyFill = `url(#${bodyGradientId})`;
  const highlightFill = `url(#${highlightGradientId})`;
  const rimStroke = `url(#${rimGradientId})`;

  return (
    <div
      ref={stageRef}
      className={cn("grok-bot-face", `grok-bot-face--tone-${tone}`, className)}
      style={{
        width: size,
        height: size,
        transform: `rotate(${headTilt}deg)`,
      }}
      data-grok-tone={tone}
      data-grok-eye-layout="upper-left"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        aria-hidden
        focusable="false"
        className="grok-bot-face__svg"
      >
        <defs>
          <filter id={shadowFilterId} x="-15%" y="-10%" width="130%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodOpacity="0.12" />
          </filter>
          <radialGradient id={bodyGradientId} cx="32%" cy="28%" r="78%">
            <stop offset="0%" stopColor={stops.sheen} />
            <stop offset="52%" stopColor={stops.base} />
            <stop offset="100%" stopColor={stops.rim} />
          </radialGradient>
          <radialGradient id={highlightGradientId} cx="78%" cy="82%" r="38%">
            <stop offset="0%" stopColor={stops.highlight} stopOpacity="0.32" />
            <stop offset="100%" stopColor={stops.rim} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={rimGradientId} x1="18%" y1="12%" x2="88%" y2="92%">
            <stop offset="0%" stopColor={stops.sheen} stopOpacity="0.55" />
            <stop offset="42%" stopColor={stops.base} stopOpacity="0.08" />
            <stop offset="100%" stopColor={stops.rim} stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <g filter={`url(#${shadowFilterId})`}>
          <circle cx="50" cy="50" r="50" className="grok-bot-face__disc" fill={bodyFill} />
          <circle
            cx="50"
            cy="50"
            r="50"
            className="grok-bot-face__disc grok-bot-face__disc-highlight"
            fill={highlightFill}
          />
          <circle
            cx="50"
            cy="50"
            r="49.2"
            className="grok-bot-face__disc-rim"
            fill="none"
            stroke={rimStroke}
            strokeWidth="1.1"
          />
        </g>
        <g className="grok-bot-face__eyes" transform={`translate(${gaze.x} ${gaze.y})`}>
          {(["left", "right"] as const).map((side) => {
            const pill = PILL_BY_SIDE[side];
            const { x, y } = slots[side];
            const scaledHeight = side === "left" ? pillHeights.outer : pillHeights.inner;
            return (
              <g
                key={side}
                className={`grok-bot-face__eye-slot grok-bot-face__eye-slot--${side}`}
                transform={`translate(${x} ${y}) rotate(${GROK_EYE_TILT_DEG})`}
              >
                <rect
                  x={-pill.width / 2}
                  y={-scaledHeight / 2}
                  width={pill.width}
                  height={scaledHeight}
                  rx={pill.width / 2}
                  className="grok-bot-face__eye"
                />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}