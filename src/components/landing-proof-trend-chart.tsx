"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  LANDING_PROOF_AI_ADOPTION_SERIES,
  LANDING_PROOF_BFS_SERIES,
  LANDING_PROOF_CHART_AI_MAX_PCT,
  LANDING_PROOF_CHART_ARIA_LABEL,
  LANDING_PROOF_CHART_ENDPOINTS,
  LANDING_PROOF_CHART_LEGEND,
  LANDING_PROOF_CHART_LEGEND_DETAIL,
  LANDING_PROOF_CHART_X_TICK_YEARS,
  LANDING_PROOF_CHART_YEAR_MAX,
  LANDING_PROOF_CHART_YEAR_MIN,
  type ProofChartPoint,
} from "@/lib/landing-proof-chart-data";

const VIEW_W = 800;
/** Taller viewBox so 2026 endpoints and their labels have more vertical room on mobile. */
const VIEW_H = 400;

/** Gap from 2026 dot to annotation column (plan: aiEndX + offset). */
const LABEL_OFFSET_X = 10;

/**
 * Y-axis visual domains (plot mapping only). Series data and sr-only table stay on
 * canonical maxima from `landing-proof-chart-data`; extra headroom separates endpoints.
 */
const CHART_AI_Y_MAX_PCT = LANDING_PROOF_CHART_AI_MAX_PCT;
const CHART_BFS_Y_MAX_MILLIONS = 8;

/** Sub-line baseline sits this far above the AI dot so the block bottom meets the dot. */
const AI_LABEL_SUB_DESCENDER = { compact: 4, default: 4 } as const;
/** Value/sub baselines inside each endpoint block. */
const PROOF_LABEL_LINE_GAP = { compact: 16, default: 16 } as const;
/** BFS value baseline below dot Y so the block top meets the dot (cap height). */
const BFS_LABEL_VALUE_DY = { compact: 12, default: 11 } as const;
/** Minimum SVG-unit gap between AI sub-line block bottom and BFS value block top. */
const MIN_ENDPOINT_LABEL_BLOCK_GAP = 24;
/** Typographic estimates for gap enforcement (SVG user units). */
const LABEL_ESTIMATES = {
  valueCapHeight: 14,
  subDescender: 13,
} as const;

const AI_STROKE_GRADIENT_STOPS = [
  { offset: "0%", color: "#b45309" },
  { offset: "22%", color: "#e85d04" },
  { offset: "48%", color: "#f9738a" },
  { offset: "74%", color: "#4ade80" },
  { offset: "100%", color: "#16a34a" },
] as const;

type ChartLayout = {
  margin: { top: number; right: number; bottom: number; left: number };
  plotW: number;
  plotH: number;
  valueFontClass: string;
  subFontClass: string;
  figureClassName: string;
};

function getChartLayout(compact: boolean): ChartLayout {
  const margin = compact
    ? { top: 28, right: 165, bottom: 36, left: 28 }
    : { top: 28, right: 130, bottom: 36, left: 28 };
  const plotW = VIEW_W - margin.left - margin.right;
  const plotH = VIEW_H - margin.top - margin.bottom;

  return {
    margin,
    plotW,
    plotH,
    valueFontClass: compact
      ? "fill-foreground text-[17px] font-semibold tabular-nums"
      : "fill-foreground text-[14px] font-semibold tabular-nums sm:text-[15px]",
    subFontClass: compact
      ? "fill-muted-foreground text-[13px]"
      : "fill-muted-foreground text-[12px]",
    figureClassName: compact
      ? "proof-chart-figure w-full sm:max-w-lg"
      : "proof-chart-figure mx-auto w-full max-w-md sm:max-w-lg",
  };
}

function getEndpointLabelY(
  compact: boolean,
  aiEndY: number,
  bfsEndY: number,
): { aiValueY: number; aiSubY: number; bfsValueY: number; bfsSubY: number } {
  const mode = compact ? "compact" : "default";
  const lineGap = PROOF_LABEL_LINE_GAP[mode];
  let aiSubY = aiEndY - AI_LABEL_SUB_DESCENDER[mode];
  let aiValueY = aiSubY - lineGap;
  let bfsValueY = bfsEndY + BFS_LABEL_VALUE_DY[mode];
  let bfsSubY = bfsValueY + lineGap;

  const aiBlockBottom = aiSubY + LABEL_ESTIMATES.subDescender;
  const bfsBlockTop = bfsValueY - LABEL_ESTIMATES.valueCapHeight;
  const blockGap = bfsBlockTop - aiBlockBottom;
  if (blockGap < MIN_ENDPOINT_LABEL_BLOCK_GAP) {
    const expand = (MIN_ENDPOINT_LABEL_BLOCK_GAP - blockGap) / 2;
    aiValueY -= expand;
    aiSubY -= expand;
    bfsValueY += expand;
    bfsSubY += expand;
  }

  return { aiValueY, aiSubY, bfsValueY, bfsSubY };
}

function createScales(layout: ChartLayout) {
  const { margin, plotW, plotH } = layout;
  const xForYear = (year: number) => {
    const span = LANDING_PROOF_CHART_YEAR_MAX - LANDING_PROOF_CHART_YEAR_MIN;
    const t = (year - LANDING_PROOF_CHART_YEAR_MIN) / span;
    return margin.left + t * plotW;
  };
  const yForPct = (pct: number) => {
    const t = pct / CHART_AI_Y_MAX_PCT;
    return margin.top + (1 - t) * plotH;
  };
  const yForMillions = (millions: number) => {
    const t = millions / CHART_BFS_Y_MAX_MILLIONS;
    return margin.top + (1 - t) * plotH;
  };
  return { xForYear, yForPct, yForMillions };
}

/** Straight segments between annual data points (polyline). */
function seriesToPath(
  points: ProofChartPoint[],
  yScale: (v: number) => number,
  xForYear: (year: number) => number,
): string {
  return points
    .map((p, i) => {
      const cmd = i === 0 ? "M" : "L";
      return `${cmd} ${xForYear(p.year).toFixed(2)} ${yScale(p.value).toFixed(2)}`;
    })
    .join(" ");
}

function useCompactViewport(): boolean {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const apply = () => setCompact(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return compact;
}

export function LandingProofTrendChart() {
  const gradientId = useId().replace(/:/g, "");
  const aiPathRef = useRef<SVGPathElement>(null);
  const bfsPathRef = useRef<SVGPathElement>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [pathsReady, setPathsReady] = useState(false);
  const compact = useCompactViewport();

  const layout = useMemo(() => getChartLayout(compact), [compact]);
  const { margin, xForYear, yForPct, yForMillions } = useMemo(() => {
    const scales = createScales(layout);
    return { margin: layout.margin, ...scales };
  }, [layout]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setPathsReady(true);
      return;
    }
    const ai = aiPathRef.current;
    const bfs = bfsPathRef.current;
    if (!ai || !bfs) return;

    for (const el of [ai, bfs]) {
      const len = el.getTotalLength();
      el.style.strokeDasharray = `${len}`;
      el.style.strokeDashoffset = `${len}`;
    }
    setPathsReady(true);
    requestAnimationFrame(() => {
      for (const el of [ai, bfs]) {
        el.style.transition = "stroke-dashoffset 1.1s ease-out";
        el.style.strokeDashoffset = "0";
      }
    });
  }, [reducedMotion, layout]);

  const aiPath = useMemo(
    () => seriesToPath([...LANDING_PROOF_AI_ADOPTION_SERIES], yForPct, xForYear),
    [xForYear, yForPct],
  );
  const bfsPath = useMemo(
    () => seriesToPath([...LANDING_PROOF_BFS_SERIES], yForMillions, xForYear),
    [xForYear, yForMillions],
  );

  const endYear = LANDING_PROOF_CHART_YEAR_MAX;
  const aiEnd = LANDING_PROOF_AI_ADOPTION_SERIES.find((p) => p.year === endYear)!;
  const bfsEnd = LANDING_PROOF_BFS_SERIES.find((p) => p.year === endYear)!;
  const aiEndX = xForYear(endYear);
  const aiEndY = yForPct(aiEnd.value);
  const bfsEndY = yForMillions(bfsEnd.value);
  const labelX = aiEndX + LABEL_OFFSET_X;
  const endpointLabels = useMemo(
    () => getEndpointLabelY(compact, aiEndY, bfsEndY),
    [compact, aiEndY, bfsEndY],
  );
  const baselineY = yForPct(0);

  return (
    <figure className={layout.figureClassName}>
      <div className="sr-only">
        {LANDING_PROOF_CHART_LEGEND.aiAdoption}: {LANDING_PROOF_CHART_LEGEND_DETAIL.aiAdoption}.{" "}
        {LANDING_PROOF_CHART_LEGEND.businessApplications}:{" "}
        {LANDING_PROOF_CHART_LEGEND_DETAIL.businessApplications}.
      </div>

      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="h-auto w-full text-foreground"
        role="img"
        aria-label={LANDING_PROOF_CHART_ARIA_LABEL}
      >
        <defs>
          <linearGradient
            id={`proof-ai-stroke-${gradientId}`}
            gradientUnits="userSpaceOnUse"
            x1={margin.left}
            y1={0}
            x2={VIEW_W - margin.right}
            y2={0}
          >
            {AI_STROKE_GRADIENT_STOPS.map((stop) => (
              <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
            ))}
          </linearGradient>
        </defs>

        <line
          x1={margin.left}
          y1={baselineY}
          x2={VIEW_W - margin.right}
          y2={baselineY}
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeWidth={1}
        />

        {LANDING_PROOF_CHART_X_TICK_YEARS.map((year) => (
          <text
            key={year}
            x={xForYear(year)}
            y={VIEW_H - 12}
            textAnchor="middle"
            className="fill-muted-foreground text-[10px] tabular-nums sm:text-[11px]"
          >
            {year}
          </text>
        ))}

        <path
          ref={bfsPathRef}
          className="proof-chart-stroke-bfs"
          d={bfsPath}
          fill="none"
          stroke="var(--proof-chart-bfs-stroke)"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={pathsReady ? 1 : 0.85}
        />
        <path
          ref={aiPathRef}
          className="proof-chart-stroke-ai"
          d={aiPath}
          fill="none"
          stroke={`url(#proof-ai-stroke-${gradientId})`}
          strokeLinecap="round"
          strokeLinejoin="miter"
          opacity={pathsReady ? 1 : 0.85}
        />

        <circle cx={aiEndX} cy={aiEndY} r={4} fill="#16a34a" />
        <circle cx={aiEndX} cy={bfsEndY} r={4} fill="var(--proof-chart-bfs-stroke)" />

        <g aria-hidden className="proof-chart-endpoint-labels">
          <text
            x={labelX}
            y={endpointLabels.aiValueY}
            textAnchor="start"
            className={layout.valueFontClass}
          >
            {LANDING_PROOF_CHART_ENDPOINTS.aiAdoptionPct}%
          </text>
          <text
            x={labelX}
            y={endpointLabels.aiSubY}
            textAnchor="start"
            className={layout.subFontClass}
          >
            AI adoption (2026)
          </text>
          <text
            x={labelX}
            y={endpointLabels.bfsValueY}
            textAnchor="start"
            className={layout.valueFontClass}
          >
            {LANDING_PROOF_CHART_ENDPOINTS.businessApplicationsMillions}M
          </text>
          <text
            x={labelX}
            y={endpointLabels.bfsSubY}
            textAnchor="start"
            className={layout.subFontClass}
          >
            New applications, US (2026)
          </text>
        </g>
      </svg>

      <table className="sr-only">
        <caption>Proof section trend data</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">AI adoption (%)</th>
            <th scope="col">US new business applications (millions)</th>
          </tr>
        </thead>
        <tbody>
          {LANDING_PROOF_AI_ADOPTION_SERIES.map((ai, i) => (
            <tr key={ai.year}>
              <td>{ai.year}</td>
              <td>{ai.value}</td>
              <td>{LANDING_PROOF_BFS_SERIES[i]?.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}