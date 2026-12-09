"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type LookBias = "left" | "right" | "up";
type ExpressionMode = "normal" | "wide" | "squint" | "focus" | "tilt";

export type GrokBotTone = "orange" | "green" | "purple" | "gray-dark" | "gray-mid";

export const GROK_BOT_TONES = ["orange", "green", "purple", "gray-dark", "gray-mid"] as const satisfies readonly GrokBotTone[];

/** Diagonal pill tilt — ~26° clockwise from vertical (reference gaze). */
export const GROK_EYE_TILT_DEG = 26;
export const GROK_EYE_WIDTH = 9;
/** Resting pill length ≈28% of 100-unit disc diameter; aspect ~1:3.1 */
export const GROK_EYE_HEIGHT_REST = 28;

/** Resting pill centers in viewBox 0–100; upper-left quadrant, inner brow slightly above outer. */
export const GROK_EYE_REST = {
  /** Outer (screen-left): near left rim, lower in the quadrant. */
  outer: { cx: 21, cy: 40 },
  /** Inner (screen-right): toward vertical center, modestly higher than outer. */
  inner: { cx: 29, cy: 36 },
} as const;

export type GrokEyeAabb = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

export type GrokEyeBounds = {
  outer: GrokEyeAabb;
  inner: GrokEyeAabb;
  /** Smallest disc-edge clearance among all pill corners (disc r=50 at 50,50). */
  minDiscEdgeInset: number;
  /** Leftmost pill corner vs circle chord at that y (outer pill). */
  outerLeftRimInset: number;
  /** Top of outer pill AABB vs disc top (y=0). */
  outerTopRimInset: number;
};

function circleLeftChordX(y: number): number {
  const dy = y - 50;
  const inner = 50 * 50 - dy * dy;
  if (inner <= 0) return 50;
  return 50 - Math.sqrt(inner);
}

function rotatedPillAabb(
  cx: number,
  cy: number,
  width: number,
  height: number,
  tiltDeg: number,
): GrokEyeAabb {
  const rad = (tiltDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const hw = width / 2;
  const hh = height / 2;
  const localCorners: [number, number][] = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [lx, ly] of localCorners) {
    const x = cx + lx * cos - ly * sin;
    const y = cy + lx * sin + ly * cos;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY };
}

function discEdgeInsetAt(x: number, y: number): number {
  const dist = Math.hypot(x - 50, y - 50);
  return 50 - dist;
}

function pillCorners(width: number, height: number, cx: number, cy: number, tiltDeg: number): [number, number][] {
  const rad = (tiltDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const hw = width / 2;
  const hh = height / 2;
  return [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ].map(([lx, ly]) => [cx + lx * cos - ly * sin, cy + lx * sin + ly * cos] as [number, number]);
}

/** Axis-aligned bounds after rotate(tilt) — for layout tests and reference calibration. */
export function grokEyeBounds(
  height = GROK_EYE_HEIGHT_REST,
  tiltDeg = GROK_EYE_TILT_DEG,
): GrokEyeBounds {
  const outer = rotatedPillAabb(
    GROK_EYE_REST.outer.cx,
    GROK_EYE_REST.outer.cy,
    GROK_EYE_WIDTH,
    height,
    tiltDeg,
  );
  const inner = rotatedPillAabb(
    GROK_EYE_REST.inner.cx,
    GROK_EYE_REST.inner.cy,
    GROK_EYE_WIDTH,
    height,
    tiltDeg,
  );

  const outerCorners = pillCorners(
    GROK_EYE_WIDTH,
    height,
    GROK_EYE_REST.outer.cx,
    GROK_EYE_REST.outer.cy,
    tiltDeg,
  );
  const innerCorners = pillCorners(
    GROK_EYE_WIDTH,
    height,
    GROK_EYE_REST.inner.cx,
    GROK_EYE_REST.inner.cy,
    tiltDeg,
  );
  const allCorners = [...outerCorners, ...innerCorners];
  const minDiscEdgeInset = Math.min(...allCorners.map(([x, y]) => discEdgeInsetAt(x, y)));

  const outerLeftRimInset = outer.minX - circleLeftChordX(outer.minY);
  const outerTopRimInset = outer.minY;

  return { outer, inner, minDiscEdgeInset, outerLeftRimInset, outerTopRimInset };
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

function biasGaze(bias: LookBias): { x: number; y: number } {
  switch (bias) {
    case "left":
      return { x: -1, y: -0.6 };
    case "right":
      return { x: 1.2, y: -0.4 };
    case "up":
      return { x: -0.6, y: -1.5 };
  }
}

/** Expression affects pill height only; centers stay at GROK_EYE_REST. */
function expressionEyeHeight(mode: ExpressionMode): number {
  switch (mode) {
    case "wide":
      return GROK_EYE_HEIGHT_REST + 4;
    case "squint":
      return 10;
    case "focus":
      return GROK_EYE_HEIGHT_REST - 2;
    case "tilt":
      return GROK_EYE_HEIGHT_REST - 1;
    default:
      return GROK_EYE_HEIGHT_REST;
  }
}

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

    const phase = seededUnit(seed, 5) * Math.PI * 2;
    const base = biasGaze(lookBias);
    tickRef.current = window.setInterval(() => {
      if (!inViewRef.current) return;
      const t = performance.now() / 1000;
      const wanderX = Math.sin(t * 0.65 + phase) * 0.9;
      const wanderY = Math.cos(t * 0.48 + phase + seed) * 0.65;
      setGaze({ x: base.x + wanderX, y: base.y + wanderY });
    }, 48);

    scheduleBlink();
    scheduleExpression();

    return clearTimers;
  }, [reducedMotion, seed, lookBias]);

  const eyeHeight = expressionEyeHeight(expression);
  const scaledHeight = Math.max(1.5, eyeHeight * blinkScale);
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
          {(
            [
              { side: "left" as const, ...GROK_EYE_REST.outer },
              { side: "right" as const, ...GROK_EYE_REST.inner },
            ] as const
          ).map(({ side, cx, cy }) => (
            <g
              key={side}
              className={`grok-bot-face__eye-slot grok-bot-face__eye-slot--${side}`}
              transform={`translate(${cx} ${cy}) rotate(${GROK_EYE_TILT_DEG})`}
            >
              <rect
                x={-GROK_EYE_WIDTH / 2}
                y={-scaledHeight / 2}
                width={GROK_EYE_WIDTH}
                height={scaledHeight}
                rx={GROK_EYE_WIDTH / 2}
                className="grok-bot-face__eye"
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}