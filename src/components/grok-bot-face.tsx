"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  GROK_MARK_DISC,
  GROK_MARK_EYE_MIN_HEIGHT_RATIO,
  GROK_MARK_EYES,
  GROK_MARK_INK_BODY_GRADIENT,
  GROK_MARK_PAPER_FILL,
  GROK_MARK_PAPER_HIGHLIGHT_GRADIENT,
  GROK_MARK_RIM_STROKE_GRADIENT,
  grokMarkEyeBounds,
  grokMarkEyeSlotProps,
  grokMarkEyeSvg,
  type GrokMarkEyeSide,
} from "@/lib/grok-mark-spec";

export type GrokBotTone = "orange" | "green" | "purple" | "gray-dark" | "gray-mid" | "gold";

export const GROK_BOT_TONES = ["orange", "green", "purple", "gray-dark", "gray-mid", "gold"] as const satisfies readonly GrokBotTone[];

export {
  GROK_MARK_DISC,
  GROK_MARK_EYES,
  GROK_MARK_PAPER_FILL,
  GROK_TARGET_ORB_REF_MAP,
  grokMarkEyeBounds,
  grokMarkEyeSvg,
} from "@/lib/grok-mark-spec";

type LookBias = "left" | "right" | "up";
type ExpressionMode = "normal" | "wide" | "squint" | "focus" | "tilt";

type GrokBotFaceProps = {
  size?: number;
  seed: 0 | 1 | 2;
  lookBias: LookBias;
  className?: string;
  /** @deprecated Ignored; kept for call-site compatibility. */
  discClassName?: string;
  tone?: GrokBotTone;
};

const EXPRESSION_MODES: ExpressionMode[] = ["normal", "wide", "focus", "tilt"];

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
    case "gold":
      return {
        sheen: "var(--grok-bot-gold-sheen)",
        base: "var(--grok-bot-gold-base)",
        rim: "var(--grok-bot-gold-rim)",
        highlight: "var(--grok-bot-gold-highlight)",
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
      return { x: 0, y: 0 };
    case "right":
      return { x: 0.6, y: 0 };
    case "up":
      return { x: 0, y: -0.6 };
  }
}

function highlightPeakOpacity(tone: GrokBotTone): number {
  switch (tone) {
    case "gray-dark":
      return 0.66;
    case "gray-mid":
      return 0.44;
    default:
      return 0.38;
  }
}

function expressionHeightScale(mode: ExpressionMode): number {
  switch (mode) {
    case "wide":
      return 1.08;
    case "squint":
      return 0.84;
    case "focus":
      return 0.94;
    case "tilt":
      return 0.97;
    default:
      return 1;
  }
}

function scaledEyeHeight(restHeight: number, mode: ExpressionMode, blinkScale: number): number {
  const minH = restHeight * GROK_MARK_EYE_MIN_HEIGHT_RATIO;
  const raw = restHeight * expressionHeightScale(mode) * blinkScale;
  return Math.max(minH, raw);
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
  const eyesClipId = `${reactId}-grok-eyes-clip`;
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

  const eyeHeights = Object.fromEntries(
    GROK_MARK_EYES.map((eye) => [
      eye.side,
      scaledEyeHeight(eye.height, expression, blinkScale),
    ]),
  ) as Record<GrokMarkEyeSide, number>;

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
        setBlinkScale(0.38);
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
      const firstCycle = expressionStep === 0;
      const delay =
        (firstCycle ? 7000 : 4500) + seededUnit(seed, 3 + expressionStep) * 3500;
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
          setHeadTilt(seededUnit(seed, 7) > 0.5 ? 2.5 : -2.5);
        } else {
          setHeadTilt(0);
        }
        scheduleExpression();
      }, delay);
      timersRef.current.push(handle);
    };

    setGaze(biasGaze(lookBias));

    const phase = seededUnit(seed, 5) * Math.PI * 2;
    const base = biasGaze(lookBias);
    tickRef.current = window.setInterval(() => {
      if (!inViewRef.current) return;
      const t = performance.now() / 1000;
      const wanderX = Math.sin(t * 0.65 + phase) * 0.45;
      const wanderY = Math.cos(t * 0.48 + phase + seed) * 0.35;
      setGaze({ x: base.x + wanderX, y: base.y + wanderY });
    }, 48);

    scheduleBlink();
    scheduleExpression();

    return clearTimers;
  }, [reducedMotion, seed, lookBias]);

  const bodyFill = `url(#${bodyGradientId})`;
  const highlightFill = `url(#${highlightGradientId})`;
  const rimStroke = `url(#${rimGradientId})`;
  const highlightPeak = highlightPeakOpacity(tone);
  const inkBodyShadowLit = tone === "gray-dark" || tone === "gray-mid";
  const { cx, cy, r } = GROK_MARK_DISC;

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
      data-grok-eye-layout="authoritative-mark"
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
          <radialGradient
            id={bodyGradientId}
            cx={GROK_MARK_INK_BODY_GRADIENT.cx}
            cy={GROK_MARK_INK_BODY_GRADIENT.cy}
            r={GROK_MARK_INK_BODY_GRADIENT.r}
          >
            {inkBodyShadowLit ? (
              <>
                <stop offset="0%" stopColor={stops.rim} />
                <stop offset="40%" stopColor={stops.base} />
                <stop offset="74%" stopColor={stops.base} />
                <stop offset="100%" stopColor={stops.sheen} />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor={stops.sheen} />
                <stop offset="48%" stopColor={stops.base} />
                <stop offset="100%" stopColor={stops.rim} />
              </>
            )}
          </radialGradient>
          <radialGradient
            id={highlightGradientId}
            cx={GROK_MARK_PAPER_HIGHLIGHT_GRADIENT.cx}
            cy={GROK_MARK_PAPER_HIGHLIGHT_GRADIENT.cy}
            r={GROK_MARK_PAPER_HIGHLIGHT_GRADIENT.r}
          >
            <stop offset="0%" stopColor={stops.highlight} stopOpacity={highlightPeak} />
            <stop offset="42%" stopColor={stops.highlight} stopOpacity={highlightPeak * 0.52} />
            <stop offset="68%" stopColor={stops.highlight} stopOpacity="0.14" />
            <stop offset="100%" stopColor={stops.rim} stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id={rimGradientId}
            x1={GROK_MARK_RIM_STROKE_GRADIENT.x1}
            y1={GROK_MARK_RIM_STROKE_GRADIENT.y1}
            x2={GROK_MARK_RIM_STROKE_GRADIENT.x2}
            y2={GROK_MARK_RIM_STROKE_GRADIENT.y2}
          >
            <stop offset="0%" stopColor={stops.rim} stopOpacity="0.55" />
            <stop offset="36%" stopColor={stops.base} stopOpacity="0.08" />
            <stop
              offset="100%"
              stopColor={inkBodyShadowLit ? stops.highlight : stops.rim}
              stopOpacity={inkBodyShadowLit ? 0.48 : 0.42}
            />
          </linearGradient>
          <clipPath id={eyesClipId}>
            <circle cx={cx} cy={cy} r={r} />
          </clipPath>
        </defs>
        <g filter={`url(#${shadowFilterId})`}>
          <circle cx={cx} cy={cy} r={r} className="grok-bot-face__disc" fill={bodyFill} />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            className="grok-bot-face__disc grok-bot-face__disc-highlight"
            fill={highlightFill}
          />
          <circle
            cx={cx}
            cy={cy}
            r={r - 0.8}
            className="grok-bot-face__disc-rim"
            fill="none"
            stroke={rimStroke}
            strokeWidth="1.15"
          />
        </g>
        <g
          className="grok-bot-face__eyes"
          transform={`translate(${gaze.x} ${gaze.y})`}
          clipPath={`url(#${eyesClipId})`}
        >
          {GROK_MARK_EYES.map((eye) => {
            const { group, rect } = grokMarkEyeSlotProps({
              eye,
              height: eyeHeights[eye.side],
              className: `grok-bot-face__eye grok-bot-face__eye--${eye.side}`,
            });
            return (
              <g key={eye.side} {...group}>
                <rect {...rect} />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/** @deprecated Use grokMarkEyeSvg from grok-mark-spec */
export const grokRestingEyeSvg = grokMarkEyeSvg;

/** @deprecated Use grokMarkEyeBounds from grok-mark-spec */
export const grokEyeBounds = grokMarkEyeBounds;