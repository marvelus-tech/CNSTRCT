import { BRAND_HEX_PATH } from "@/lib/brand-hex-path";
import { cn } from "@/lib/utils";

/** HERO_MAC_ICON_SPEC_V4 — hero-mac-icon-spec-v4.md; Ref B: reference-user-jpg-icon.jpg */
const SPEC = {
  chassis: { x: 355, y: 349, w: 313, h: 366, rx: 59 },
  well: { x: 357, y: 346, w: 309, h: 230, rx: 36 },
  bezel: { x: 399, y: 392, w: 228, h: 167, rx: 22 },
  display: { x: 404, y: 404, w: 217, h: 142, rx: 12 },
  floppy: { x: 510, y: 602, w: 122, h: 14 },
  hex: { x: 361, y: 566, w: 79, h: 103 },
  chinSplitRatio: 0.555,
} as const;

/** Ref B muted stripes; vertical center lift via per-band linearGradient in defs. */
const STRIPE_BANDS = [
  { hi: "#8AB078", lo: "#6E8F62" },
  { hi: "#DAAA38", lo: "#B89228" },
  { hi: "#D8862C", lo: "#B86E22" },
  { hi: "#C54C46", lo: "#A83E3A" },
  { hi: "#8C528A", lo: "#744272" },
  { hi: "#508AAC", lo: "#427490" },
] as const;

const chassis = SPEC.chassis;
const well = SPEC.well;
const bezel = SPEC.bezel;
const display = SPEC.display;
const stripeH = display.h / 6;
const displayBottom = display.y + display.h;
const chassisBottom = chassis.y + chassis.h;
const seamY = Math.round(chassis.y + chassis.h * SPEC.chinSplitRatio);
const hexScale = (chassis.w * 0.062) / 100;
const glossArcH = display.h * 0.45;
const chinSideInset = chassis.w * 0.05;

type HeroMacIconProps = {
  className?: string;
};

/** Front-facing squircle skeuomorphic computer icon (generic BizOS hex, retro stripes). */
export function HeroMacIcon({ className }: HeroMacIconProps) {
  const hexTx = SPEC.hex.x + (SPEC.hex.w - 100 * hexScale) / 2;
  const hexTy = SPEC.hex.y + (SPEC.hex.h - 108.36 * hexScale) / 2;

  return (
    <svg
      className={cn("hero-mac hero-mac--svg", className)}
      viewBox="0 0 1024 1024"
      role="presentation"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="heroMacHood" x1="18%" y1="0%" x2="82%" y2="100%">
          <stop offset="0%" stopColor="#B8B3AB" />
          <stop offset="55%" stopColor="#C4BFB6" />
          <stop offset="100%" stopColor="#C8C4BC" />
        </linearGradient>
        <linearGradient id="heroMacChin" x1="18%" y1="0%" x2="82%" y2="100%">
          <stop offset="0%" stopColor="#EDEAE4" />
          <stop offset="100%" stopColor="#F4F3EE" />
        </linearGradient>
        <linearGradient id="heroMacHoodHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="heroMacWellFill" x1="8%" y1="0%" x2="92%" y2="100%">
          <stop offset="0%" stopColor="#A8A095" />
          <stop offset="45%" stopColor="#969088" />
          <stop offset="100%" stopColor="#7A746C" />
        </linearGradient>
        <linearGradient id="heroMacWellLip" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="heroMacBezel" cx="50%" cy="36%" r="78%">
          <stop offset="0%" stopColor="#141414" />
          <stop offset="100%" stopColor="#1A1A1A" />
        </radialGradient>
        <radialGradient id="heroMacGlossArc" cx="50%" cy="0%" r="92%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="heroMacBarrel" cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="58%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
        </radialGradient>
        <radialGradient id="heroMacVignette" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="72%" stopColor="#000000" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </radialGradient>
        {STRIPE_BANDS.map((band, i) => (
          <linearGradient key={band.hi} id={`heroMacStripeGrad${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={band.lo} />
            <stop offset="42%" stopColor={band.hi} />
            <stop offset="58%" stopColor={band.hi} />
            <stop offset="100%" stopColor={band.lo} />
          </linearGradient>
        ))}
        <filter id="heroMacRecessInset" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5.5" result="blur" />
          <feOffset dx="4" dy="5" in="blur" result="offsetBlur" />
          <feComposite in="offsetBlur" in2="SourceAlpha" operator="out" result="inverse" />
          <feFlood floodColor="#14110E" floodOpacity="0.58" result="color" />
          <feComposite in="color" in2="inverse" operator="in" result="shadow" />
          <feComposite in="shadow" in2="SourceAlpha" operator="in" result="innerShadow" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerShadow" />
          </feMerge>
        </filter>
        <filter id="heroMacHexStamp" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="blur" />
          <feOffset dx="1.2" dy="1.4" in="blur" result="offDark" />
          <feComposite in="offDark" in2="SourceAlpha" operator="out" result="inDark" />
          <feFlood floodColor="#A89E8C" floodOpacity="0.55" result="dark" />
          <feComposite in="dark" in2="inDark" operator="in" result="shadow" />
          <feOffset dx="-0.9" dy="-1" in="SourceAlpha" result="offLight" />
          <feGaussianBlur in="offLight" stdDeviation="0.6" result="blurLight" />
          <feComposite in="blurLight" in2="SourceAlpha" operator="out" result="inLight" />
          <feFlood floodColor="#FFFFFF" floodOpacity="0.25" result="light" />
          <feComposite in="light" in2="inLight" operator="in" result="highlight" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="highlight" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="heroMacFloppyInset" x="-50%" y="-120%" width="200%" height="340%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
          <feOffset dy="2" in="blur" result="off" />
          <feComposite in="off" in2="SourceAlpha" operator="out" result="inverse" />
          <feFlood floodColor="#1A1A1A" floodOpacity="0.5" result="color" />
          <feComposite in="color" in2="inverse" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shadow" />
          </feMerge>
        </filter>
        <clipPath id="heroMacDisplayClip">
          <rect x={display.x} y={display.y} width={display.w} height={display.h} rx={display.rx} ry={display.rx} />
        </clipPath>
        <clipPath id="heroMacChassisClip">
          <rect
            x={chassis.x}
            y={chassis.y}
            width={chassis.w}
            height={chassis.h}
            rx={chassis.rx}
            ry={chassis.rx}
          />
        </clipPath>
        <clipPath id="heroMacHoodHighlightClip">
          <rect x={chassis.x} y={chassis.y} width={chassis.w} height={chassis.h * 0.08} />
        </clipPath>
        <clipPath id="heroMacGlossTopClip">
          <rect x={display.x} y={display.y} width={display.w} height={glossArcH} rx={display.rx} ry={display.rx} />
        </clipPath>
      </defs>

      <g id="hero-mac-L01" clipPath="url(#heroMacChassisClip)">
        <ellipse
          cx={chassis.x + chassis.w / 2}
          cy={chassisBottom + 16}
          rx={chassis.w * 0.4}
          ry={14}
          fill="#222222"
          opacity="var(--hero-mac-ground-opacity, 0)"
        />
      </g>

      <g id="hero-mac-L02-L04" clipPath="url(#heroMacChassisClip)">
        <rect
          x={chassis.x}
          y={chassis.y}
          width={chassis.w}
          height={seamY - chassis.y}
          fill="url(#heroMacHood)"
        />
        <rect
          x={chassis.x}
          y={seamY}
          width={chassis.w}
          height={chassisBottom - seamY}
          fill="url(#heroMacChin)"
        />
        <rect
          x={chassis.x + 20}
          y={seamY - 3}
          width={chassis.w - 40}
          height={3}
          fill="#000000"
          opacity="0.12"
        />
        <line
          x1={chassis.x + 24}
          y1={seamY}
          x2={chassis.x + chassis.w - 24}
          y2={seamY}
          stroke="#A39E96"
          strokeWidth="1"
        />
        <line
          x1={chassis.x + 24}
          y1={seamY + 1}
          x2={chassis.x + chassis.w - 24}
          y2={seamY + 1}
          stroke="#FFFFFF"
          strokeWidth="1"
          opacity="0.35"
        />
        <line
          x1={chassis.x + chinSideInset}
          y1={seamY + 4}
          x2={chassis.x + chinSideInset}
          y2={chassisBottom - 18}
          stroke="#D0CCC4"
          strokeWidth="1"
          opacity="0.4"
        />
        <line
          x1={chassis.x + chassis.w - chinSideInset}
          y1={seamY + 4}
          x2={chassis.x + chassis.w - chinSideInset}
          y2={chassisBottom - 18}
          stroke="#D0CCC4"
          strokeWidth="1"
          opacity="0.4"
        />
        <g clipPath="url(#heroMacHoodHighlightClip)">
          <rect
            x={chassis.x}
            y={chassis.y}
            width={chassis.w}
            height={chassis.h * 0.12}
            fill="url(#heroMacHoodHighlight)"
          />
        </g>
        <rect
          x={chassis.x}
          y={chassis.y}
          width={chassis.w}
          height={chassis.h}
          rx={chassis.rx}
          ry={chassis.rx}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.1"
          opacity="0.55"
        />
        <rect
          x={chassis.x}
          y={chassis.y}
          width={chassis.w}
          height={chassis.h}
          rx={chassis.rx}
          ry={chassis.rx}
          fill="none"
          stroke="#000000"
          strokeWidth="1.5"
          opacity="0.08"
        />
      </g>

      <g id="hero-mac-L05" filter="url(#heroMacRecessInset)">
        <rect x={well.x} y={well.y} width={well.w} height={well.h} rx={well.rx} ry={well.rx} fill="url(#heroMacWellFill)" />
      </g>

      <g id="hero-mac-L06">
        <rect
          x={well.x + 8}
          y={well.y + well.h - 10}
          width={well.w - 16}
          height={6}
          rx={2}
          fill="url(#heroMacWellLip)"
        />
      </g>

      <g id="hero-mac-L07">
        <rect
          x={bezel.x}
          y={bezel.y}
          width={bezel.w}
          height={bezel.h}
          rx={bezel.rx}
          ry={bezel.rx}
          fill="url(#heroMacBezel)"
        />
        <line
          x1={bezel.x + 4}
          y1={bezel.y + bezel.h - 3}
          x2={bezel.x + bezel.w - 4}
          y2={bezel.y + bezel.h - 3}
          stroke="#404040"
          strokeWidth="1"
          opacity="0.6"
          strokeLinecap="round"
        />
      </g>

      <g id="hero-mac-L08" clipPath="url(#heroMacDisplayClip)">
        {STRIPE_BANDS.map((band, i) => (
          <g key={band.hi}>
            <rect
              x={display.x}
              y={display.y + i * stripeH}
              width={display.w}
              height={i === 5 ? stripeH + 0.5 : stripeH}
              fill={band.hi}
            />
            <rect
              x={display.x}
              y={display.y + i * stripeH}
              width={display.w}
              height={i === 5 ? stripeH + 0.5 : stripeH}
              fill={`url(#heroMacStripeGrad${i})`}
              className={`hero-mac__stripe hero-mac__stripe--${i + 1}`}
            />
          </g>
        ))}
      </g>

      <g id="hero-mac-L09" clipPath="url(#heroMacDisplayClip)" style={{ mixBlendMode: "multiply" }} opacity={0.4}>
        <rect x={display.x} y={display.y} width={display.w} height={display.h} fill="url(#heroMacBarrel)" />
      </g>

      <g id="hero-mac-L10" clipPath="url(#heroMacDisplayClip)" style={{ mixBlendMode: "multiply" }} opacity={0.35}>
        <rect x={display.x} y={display.y} width={display.w} height={display.h} fill="url(#heroMacVignette)" />
      </g>

      <g id="hero-mac-L11" clipPath="url(#heroMacDisplayClip)">
        <g clipPath="url(#heroMacGlossTopClip)">
          <rect x={display.x} y={display.y} width={display.w} height={glossArcH} fill="url(#heroMacGlossArc)" />
        </g>
        <ellipse
          cx={display.x + display.w * 0.4}
          cy={display.y + display.h * 0.74}
          rx={display.w * 0.32}
          ry={display.h * 0.1}
          fill="#FFFFFF"
          opacity="0.08"
        />
      </g>

      <g
        id="hero-mac-L13"
        transform={`translate(${hexTx} ${hexTy}) scale(${hexScale})`}
        filter="url(#heroMacHexStamp)"
      >
        <path d={BRAND_HEX_PATH} fill="#E8E4DC" stroke="none" />
      </g>

      <g id="hero-mac-L14" filter="url(#heroMacFloppyInset)">
        <rect
          x={SPEC.floppy.x}
          y={SPEC.floppy.y - 4}
          width={SPEC.floppy.w}
          height={SPEC.floppy.h + 8}
          rx={SPEC.floppy.h / 2 + 4}
          fill="#C8C2B8"
        />
        <rect
          x={SPEC.floppy.x + 2}
          y={SPEC.floppy.y - 3}
          width={SPEC.floppy.w - 4}
          height={2}
          rx={1}
          fill="#000000"
          opacity="0.14"
        />
        <rect
          x={SPEC.floppy.x + 2}
          y={SPEC.floppy.y - 1}
          width={SPEC.floppy.w - 4}
          height={2}
          rx={1}
          fill="#FFFFFF"
          opacity="0.28"
        />
        <rect
          x={SPEC.floppy.x + 8}
          y={SPEC.floppy.y + SPEC.floppy.h - 1}
          width={SPEC.floppy.w - 16}
          height={2}
          rx={1}
          fill="#FFFFFF"
          opacity="0.18"
        />
        <rect
          x={SPEC.floppy.x + 8}
          y={SPEC.floppy.y + 1}
          width={SPEC.floppy.w - 16}
          height={SPEC.floppy.h - 2}
          rx={5}
          fill="#3A3836"
        />
        <rect
          x={SPEC.floppy.x + 20}
          y={SPEC.floppy.y + SPEC.floppy.h / 2 - 0.75}
          width={SPEC.floppy.w - 50}
          height={1.5}
          rx={0.75}
          fill="#A8A4A0"
        />
        <rect
          x={SPEC.floppy.x + SPEC.floppy.w - 22}
          y={SPEC.floppy.y + SPEC.floppy.h / 2 - 2}
          width={4}
          height={4}
          rx={0.5}
          fill="#5C5A58"
        />
        <rect
          x={SPEC.floppy.x + SPEC.floppy.w - 22}
          y={SPEC.floppy.y + SPEC.floppy.h / 2 - 2}
          width={4}
          height={1.25}
          fill="#9A9692"
          opacity="0.55"
        />
        <circle
          cx={SPEC.floppy.x + SPEC.floppy.w - 7}
          cy={SPEC.floppy.y + SPEC.floppy.h / 2}
          r={1.75}
          fill="#1A1A1A"
        />
        <circle
          cx={SPEC.floppy.x + SPEC.floppy.w - 7}
          cy={SPEC.floppy.y + SPEC.floppy.h / 2}
          r={0.85}
          fill="#4A4846"
        />
      </g>

      <g id="hero-mac-L15">
        <path
          d={`M ${chassis.x + 48} ${chassis.y + 20} Q ${chassis.x + chassis.w / 2} ${chassis.y + 10} ${chassis.x + chassis.w - 48} ${chassis.y + 20}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d={`M ${chassis.x + 22} ${chassis.y + 52} Q ${chassis.x + 14} ${chassis.y + chassis.h / 2} ${chassis.x + 22} ${chassis.y + chassis.h - 52}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.42"
        />
        <path
          d={`M ${chassis.x + chassis.w - 22} ${chassis.y + 60} Q ${chassis.x + chassis.w - 12} ${chassis.y + chassis.h / 2} ${chassis.x + chassis.w - 22} ${chassis.y + chassis.h - 48}`}
          fill="none"
          stroke="#000000"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.1"
        />
      </g>
    </svg>
  );
}