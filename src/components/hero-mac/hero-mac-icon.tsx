import { BRAND_HEX_PATH } from "@/lib/brand-hex-path";
import { cn } from "@/lib/utils";

/**
 * HERO_MAC_ICON_SPEC (ref-analysis, v2 primary)
 * Canvas: viewBox 0 0 1024 1024. Bounds below are normalized (square-fit from 1200×900 ref).
 *
 * Layers (paint order): ground → chassisOuter → well/recess → bezelRing → display stripes
 * → vignette → gloss arc → chin → hex deboss → floppy → rim highlights.
 *
 * Normalized bounds [x0,y0,x1,y1]:
 *   chassisOuter     0.3467, 0.3408, 0.6525, 0.6983  (rx ≈ 0.058 of canvas, ~19% of chassis w)
 *   wellOuter        0.3492, 0.3375, 0.6508, 0.5617
 *   bezelRing        0.3892, 0.3825, 0.6117, 0.5458
 *   display (clip)   0.3942, 0.3950, 0.6058, 0.5333
 *   gloss arc (est)  0.3942, 0.3950, 0.6058, 0.4525  (apex y ≈ 0.444)
 *   floppy cluster   0.4983, 0.5875, 0.6175, 0.6008
 *   hex deboss zone  0.3525, 0.5525, 0.4292, 0.6533
 *
 * Insets: well→display ≈ 0.045 per side; stripe bands = 6 equal thirds of display height.
 *
 * Stripe colors (v2 eyedropper, center column): #90CB77 #FFBF1F #FF900D #E9483E #964395 #66B7E6
 * Plan targets (tune ΔE):                  #5DBE4B #F7D51E #F7941D #ED1C24 #9B59B6 #2F80ED
 *
 * Chassis plastic (v2): hi #F3F0E9, mid #E6E1D6, low #BDB6A4. Bezel fill target #1A1A1A.
 *
 * Root cause (v1 dark hero): className on SVG gradient <stop> does not set stop-color in
 * browsers; use stopColor or style.stopColor on every stop. See internal/hero-mac-icon-spec.md.
 */
type HeroMacIconProps = {
  className?: string;
};

/** Front-facing squircle skeuomorphic computer icon (generic BizOS hex, retro stripes). */
export function HeroMacIcon({ className }: HeroMacIconProps) {
  const stripeH = 505 / 6;
  const stripeYs = [0, 1, 2, 3, 4, 5].map((i) => 145 + i * stripeH);

  return (
    <svg
      className={cn("hero-mac hero-mac--svg", className)}
      viewBox="0 0 1024 1024"
      role="presentation"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="heroMacChassis" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-chassis-hi" stopColor="#f4f1e8" />
          <stop offset="48%" className="hero-mac__stop-chassis-mid" stopColor="#e6e1d6" />
          <stop offset="100%" className="hero-mac__stop-chassis-low" stopColor="#d9d2c6" />
        </linearGradient>
        <linearGradient id="heroMacChassisRim" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.55" />
          <stop offset="35%" stopColor="#fffdf8" stopOpacity="0" />
          <stop offset="100%" stopColor="#6f6860" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="heroMacWellShadow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-recess-top" stopColor="#a8a195" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#8f8980" stopOpacity="0.35" />
          <stop offset="100%" className="hero-mac__stop-recess-bottom" stopColor="#8f8980" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="heroMacGloss" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="heroMacFaceLow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" className="hero-mac__stop-chassis-mid" stopColor="#e6e1d6" />
          <stop offset="100%" className="hero-mac__stop-chassis-low" stopColor="#d9d2c6" />
        </linearGradient>
        <radialGradient id="heroMacVignette" cx="50%" cy="52%" r="58%">
          <stop offset="58%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.42" />
        </radialGradient>
        <filter id="heroMacInnerShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feOffset dx="0" dy="5" />
          <feGaussianBlur stdDeviation="11" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="arithmetic" k2="-1" k3="1" />
        </filter>
        <filter id="heroMacDeboss" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="blur" />
          <feOffset dy="2.5" result="offDown" />
          <feComposite in="offDown" in2="SourceAlpha" operator="out" result="innerDown" />
          <feFlood floodColor="#6f6860" floodOpacity="0.45" result="tone" />
          <feComposite in="tone" in2="innerDown" operator="in" result="shadow" />
          <feOffset dy="-1.2" in="SourceAlpha" result="offUp" />
          <feGaussianBlur in="offUp" stdDeviation="1" result="blurUp" />
          <feComposite in="blurUp" in2="SourceAlpha" operator="out" result="innerUp" />
          <feFlood floodColor="#fffdf8" floodOpacity="0.35" result="hi" />
          <feComposite in="hi" in2="innerUp" operator="in" result="highlight" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="highlight" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="heroMacFloppyWell" x="-40%" y="-80%" width="180%" height="260%">
          <feOffset dy="2" />
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feComposite in="SourceGraphic" in2="b" operator="arithmetic" k2="-0.55" k3="1" />
        </filter>
        <clipPath id="heroMacDisplayClip">
          <rect x="145" y="145" width="734" height="505" rx="28" ry="28" />
        </clipPath>
        <clipPath id="heroMacGlossClip">
          <path d="M 145 145 L 879 145 L 879 360 Q 512 430 145 360 Z" />
        </clipPath>
      </defs>

      {/* Optional ground ellipse */}
      <ellipse
        className="hero-mac__ground-shadow"
        cx="512"
        cy="938"
        rx="312"
        ry="34"
        opacity="var(--hero-mac-ground-opacity, 0.06)"
      />

      {/* Outer chassis squircle */}
      <rect x="70" y="65" width="884" height="894" rx="185" ry="185" fill="url(#heroMacChassis)" />
      <rect
        x="70"
        y="65"
        width="884"
        height="894"
        rx="185"
        ry="185"
        fill="url(#heroMacChassisRim)"
        opacity="0.65"
      />

      {/* Screen well recess */}
      <rect
        x="108"
        y="108"
        width="808"
        height="582"
        rx="46"
        ry="46"
        fill="url(#heroMacWellShadow)"
        filter="url(#heroMacInnerShadow)"
      />

      {/* Dark bezel ring */}
      <rect x="115" y="115" width="794" height="565" rx="40" ry="40" className="hero-mac__bezel-ring" />

      {/* Retro stripes */}
      <g clipPath="url(#heroMacDisplayClip)">
        <rect
          x="145"
          y={stripeYs[0]}
          width="734"
          height={stripeH}
          className="hero-mac__stripe hero-mac__stripe--1"
        />
        <rect
          x="145"
          y={stripeYs[1]}
          width="734"
          height={stripeH}
          className="hero-mac__stripe hero-mac__stripe--2"
        />
        <rect
          x="145"
          y={stripeYs[2]}
          width="734"
          height={stripeH}
          className="hero-mac__stripe hero-mac__stripe--3"
        />
        <rect
          x="145"
          y={stripeYs[3]}
          width="734"
          height={stripeH}
          className="hero-mac__stripe hero-mac__stripe--4"
        />
        <rect
          x="145"
          y={stripeYs[4]}
          width="734"
          height={stripeH}
          className="hero-mac__stripe hero-mac__stripe--5"
        />
        <rect
          x="145"
          y={stripeYs[5]}
          width="734"
          height={stripeH + 2}
          className="hero-mac__stripe hero-mac__stripe--6"
        />
      </g>

      {/* Screen vignette */}
      <rect
        x="145"
        y="145"
        width="734"
        height="505"
        rx="28"
        ry="28"
        fill="url(#heroMacVignette)"
        clipPath="url(#heroMacDisplayClip)"
      />

      {/* CRT gloss */}
      <rect
        x="145"
        y="145"
        width="734"
        height="505"
        fill="url(#heroMacGloss)"
        clipPath="url(#heroMacGlossClip)"
      />

      {/* Lower faceplate */}
      <path
        d="M 95 688 Q 95 662 122 662 H 902 Q 929 662 929 688 V 922 Q 929 948 902 948 H 122 Q 95 948 95 922 Z"
        fill="url(#heroMacFaceLow)"
        opacity="0.98"
      />

      {/* Debossed BizOS hex */}
      <g transform="translate(148 748) scale(0.52)" filter="url(#heroMacDeboss)">
        <path
          className="hero-mac__hex-mark"
          d={BRAND_HEX_PATH}
          strokeWidth="1.2"
          opacity="0.92"
        />
      </g>

      {/* Floppy recess cluster (right third of chin) */}
      <g filter="url(#heroMacFloppyWell)">
        <rect x="612" y="762" width="228" height="52" rx="18" className="hero-mac__bezel-inner" />
        <rect x="628" y="776" width="196" height="24" rx="6" className="hero-mac__bezel-ring" />
        <rect x="640" y="782" width="172" height="5" rx="2" className="hero-mac__floppy-slot" opacity="0.85" />
        <rect x="662" y="788" width="88" height="3" rx="1" fill="#e8e2d8" opacity="0.55" />
        <rect x="832" y="782" width="10" height="10" rx="2" fill="#3a3834" />
        <circle cx="856" cy="787" r="4" className="hero-mac__bezel-inner" />
      </g>

      {/* Rim highlights (top-left key light) */}
      <path
        d="M 118 118 Q 512 98 906 118"
        fill="none"
        stroke="#fffdf8"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.32"
      />
      <path
        d="M 118 118 Q 98 512 118 906"
        fill="none"
        stroke="#fffdf8"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.28"
      />
      <path
        d="M 906 118 Q 926 512 906 906"
        fill="none"
        stroke="#6f6860"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.18"
      />
    </svg>
  );
}