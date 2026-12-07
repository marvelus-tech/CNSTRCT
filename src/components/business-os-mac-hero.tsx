"use client";

import { cn } from "@/lib/utils";
import { useId } from "react";

type BusinessOsMacHeroProps = {
  className?: string;
};

/** Vintage all-in-one computer silhouette for the landing hero experiment. */
export function BusinessOsMacHero({ className }: BusinessOsMacHeroProps) {
  const rawId = useId();
  const id = rawId.replace(/:/g, "");

  return (
    <svg
      className={cn("hero-mac", className)}
      viewBox="0 0 160 172"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="BizOS business computer"
      data-testid="hero-mac-lockup"
    >
      <title>BizOS business computer</title>
      <defs>
        <linearGradient id={`${id}-chassis-front`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-chassis-hi" />
          <stop offset="55%" className="hero-mac__stop-chassis-mid" />
          <stop offset="100%" className="hero-mac__stop-chassis-low" />
        </linearGradient>
        <linearGradient id={`${id}-side-depth`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" className="hero-mac__stop-side-mid" />
          <stop offset="100%" className="hero-mac__stop-side-deep" />
        </linearGradient>
        <linearGradient id={`${id}-top-edge`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-edge-hi" stopOpacity={0.85} />
          <stop offset="100%" className="hero-mac__stop-edge-hi" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}-bezel-outer`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-bezel-hi" />
          <stop offset="45%" className="hero-mac__stop-bezel-mid" />
          <stop offset="100%" className="hero-mac__stop-bezel-low" />
        </linearGradient>
        <linearGradient id={`${id}-bezel-recess`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-recess-top" />
          <stop offset="100%" className="hero-mac__stop-recess-bottom" />
        </linearGradient>
        <radialGradient id={`${id}-screen-vignette`} cx="50%" cy="42%" r="68%">
          <stop offset="0%" className="hero-mac__stop-screen-mid" />
          <stop offset="72%" className="hero-mac__stop-screen-mid" />
          <stop offset="100%" className="hero-mac__stop-screen-edge" />
        </radialGradient>
        <linearGradient id={`${id}-pedestal-front`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-pedestal-hi" />
          <stop offset="100%" className="hero-mac__stop-pedestal-low" />
        </linearGradient>
        <linearGradient id={`${id}-pedestal-side`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" className="hero-mac__stop-pedestal-side-mid" />
          <stop offset="100%" className="hero-mac__stop-pedestal-side-deep" />
        </linearGradient>
        <filter id={`${id}-ground-blur`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={`${id}-recess-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1.2" stdDeviation="1.1" floodColor="#121418" floodOpacity={0.45} />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse
        className="hero-mac__ground-shadow"
        cx="78"
        cy="165"
        rx="52"
        ry="7"
        filter={`url(#${id}-ground-blur)`}
      />

      {/* Pedestal side + front */}
      <path
        className="hero-mac__pedestal-side"
        d="M108 132 L128 137 L128 148 L108 144 Z"
        fill={`url(#${id}-pedestal-side)`}
      />
      <path
        className="hero-mac__pedestal"
        d="M30 130h82c3.3 0 6 2.7 6 6v5c0 2.2-1.8 4-4 4H28c-2.2 0-4-1.8-4-4v-5c0-3.3 2.7-6 6-6z"
        fill={`url(#${id}-pedestal-front)`}
      />
      <path
        className="hero-mac__pedestal-lip"
        d="M32 130h76c2.2 0 4 1.8 4 4v1H28v-1c0-2.2 1.8-4 4-4z"
        opacity={0.55}
      />

      {/* Right depth plane (behind front) */}
      <path
        className="hero-mac__side-top"
        d="M106 28 L126 36 L126 38 L106 32 Z"
        fill={`url(#${id}-side-depth)`}
      />
      <path
        className="hero-mac__side"
        d="M106 32 L126 38 L126 122 L106 116 V32 Z"
        fill={`url(#${id}-side-depth)`}
      />

      {/* Front chassis */}
      <path
        className="hero-mac__chassis"
        d="M28 32h74c5.5 0 10 4.5 10 10v78c0 5.5-4.5 10-10 10H28c-5.5 0-10-4.5-10-10V42c0-5.5 4.5-10 10-10z"
        fill={`url(#${id}-chassis-front)`}
      />
      <path
        className="hero-mac__chassis-highlight"
        d="M30 34h70c4 0 7 3 7 7v3H23v-3c0-4 3-7 7-7z"
        fill={`url(#${id}-top-edge)`}
      />
      <path
        className="hero-mac__chassis-shade"
        d="M23 114h96v6c0 4-3 7-7 7H30c-4 0-7-3-7-7v-6z"
        opacity={0.22}
      />

      {/* Screen bay: stacked bezels + blank panel */}
      <g filter={`url(#${id}-recess-shadow)`}>
        <rect
          className="hero-mac__bezel-outer"
          x="36"
          y="44"
          width="68"
          height="54"
          rx="5"
          fill={`url(#${id}-bezel-outer)`}
        />
        <rect
          className="hero-mac__bezel-recess"
          x="39"
          y="47"
          width="62"
          height="48"
          rx="4"
          fill={`url(#${id}-bezel-recess)`}
        />
        <rect
          className="hero-mac__bezel-inner"
          x="42"
          y="50"
          width="56"
          height="42"
          rx="3"
        />
        <rect
          className="hero-mac__screen"
          x="44"
          y="52"
          width="52"
          height="38"
          rx="2.5"
          fill={`url(#${id}-screen-vignette)`}
        />
      </g>
      <path
        className="hero-mac__screen-glass"
        d="M45 53h50c1.5 0 2.5 1 2.5 2.5v6c0 1-4 3-6 3H48c-2 0-6-2-6-3v-6c0-1.5 1-2.5 2.5-2.5z"
        opacity={0.35}
      />

      {/* Minimal front details */}
      <rect className="hero-mac__floppy-slot" x="54" y="106" width="32" height="3.5" rx="1.25" />
      <circle className="hero-mac__led" cx="98" cy="108" r="2" />
      <circle className="hero-mac__led-glow" cx="98" cy="108" r="4" opacity={0.35} />
    </svg>
  );
}