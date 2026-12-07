import { BRAND_HEX_PATH } from "@/lib/brand-hex-path";
import { cn } from "@/lib/utils";

/** HERO_MAC_ICON_SPEC + v3 polish: hero-mac-svg-gap-analysis.md */
const SPEC = {
  chassis: { x: 355, y: 349, w: 313, h: 366, rx: 59 },
  well: { x: 357, y: 346, w: 309, h: 230, rx: 36 },
  bezel: { x: 399, y: 392, w: 228, h: 167, rx: 22 },
  display: { x: 404, y: 404, w: 217, h: 142, rx: 12 },
  floppy: { x: 510, y: 602, w: 122, h: 14 },
  hex: { x: 361, y: 566, w: 79, h: 103 },
  chinSplitRatio: 0.555,
} as const;

/** Muted vintage stripes with band shading (top +6% / bottom −8% luminance). */
const STRIPE_BANDS = [
  { hi: "#8CC478", lo: "#769E62" },
  { hi: "#F0B820", lo: "#D49A18" },
  { hi: "#F08E20", lo: "#CC7510" },
  { hi: "#DC4A42", lo: "#BC3A34" },
  { hi: "#924890", lo: "#7A3C78" },
  { hi: "#62B0DC", lo: "#5294BC" },
] as const;

const chassis = SPEC.chassis;
const well = SPEC.well;
const bezel = SPEC.bezel;
const display = SPEC.display;
const stripeH = display.h / 6;
const displayBottom = display.y + display.h;
const chassisBottom = chassis.y + chassis.h;
const seamY = Math.round(chassis.y + chassis.h * SPEC.chinSplitRatio);
const hexScale = (chassis.w * 0.075) / 100;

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
        <linearGradient id="heroMacHood" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#D8D2C4" />
          <stop offset="100%" stopColor="#E8E4DA" />
        </linearGradient>
        <linearGradient id="heroMacChin" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#EDE9E0" />
          <stop offset="100%" stopColor="#F5F2EB" />
        </linearGradient>
        <linearGradient id="heroMacHoodHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="heroMacWellFill" x1="8%" y1="0%" x2="92%" y2="100%">
          <stop offset="0%" stopColor="#B8B0A4" />
          <stop offset="50%" stopColor="#A39C90" />
          <stop offset="100%" stopColor="#8F8980" />
        </linearGradient>
        <linearGradient id="heroMacWellLip" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="heroMacBezel" cx="50%" cy="36%" r="78%">
          <stop offset="0%" stopColor="#141414" />
          <stop offset="100%" stopColor="#1A1A1A" />
        </radialGradient>
        <linearGradient id="heroMacGlossDiag" x1="15%" y1="8%" x2="88%" y2="58%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="heroMacBarrel" cx="50%" cy="48%" r="58%">
          <stop offset="45%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.15" />
        </radialGradient>
        <radialGradient id="heroMacVignette" cx="50%" cy="52%" r="64%">
          <stop offset="55%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </radialGradient>
        {STRIPE_BANDS.map((band, i) => (
          <linearGradient key={band.hi} id={`heroMacStripeGrad${i}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={band.hi} />
            <stop offset="100%" stopColor={band.lo} />
          </linearGradient>
        ))}
        <filter id="heroMacRecessInset" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4.5" result="blur" />
          <feOffset dx="3.5" dy="4.5" in="blur" result="offsetBlur" />
          <feComposite in="offsetBlur" in2="SourceAlpha" operator="out" result="inverse" />
          <feFlood floodColor="#1A1612" floodOpacity="0.52" result="color" />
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
        <line
          x1={chassis.x + 24}
          y1={seamY}
          x2={chassis.x + chassis.w - 24}
          y2={seamY}
          stroke="#B8B0A0"
          strokeWidth="1"
        />
        <line
          x1={chassis.x + 24}
          y1={seamY + 1}
          x2={chassis.x + chassis.w - 24}
          y2={seamY + 1}
          stroke="#FFFFFF"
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
        <rect
          x={bezel.x + 3}
          y={bezel.y + bezel.h - 5}
          width={bezel.w - 6}
          height={2}
          rx={1}
          fill="#3A3A3A"
          opacity="0.55"
        />
      </g>

      <g id="hero-mac-L08-L09" clipPath="url(#heroMacDisplayClip)">
        {STRIPE_BANDS.map((band, i) => (
          <rect
            key={band.hi}
            x={display.x}
            y={display.y + i * stripeH}
            width={display.w}
            height={i === 5 ? stripeH + 0.5 : stripeH}
            fill={`url(#heroMacStripeGrad${i})`}
            className={`hero-mac__stripe hero-mac__stripe--${i + 1}`}
          />
        ))}
        <rect
          x={display.x}
          y={display.y}
          width={display.w}
          height={display.h}
          fill="url(#heroMacBarrel)"
        />
      </g>

      <g id="hero-mac-L10" clipPath="url(#heroMacDisplayClip)">
        <rect x={display.x} y={display.y} width={display.w} height={display.h} fill="url(#heroMacVignette)" />
      </g>

      <g id="hero-mac-L11" clipPath="url(#heroMacDisplayClip)">
        <rect x={display.x} y={display.y} width={display.w} height={display.h} fill="url(#heroMacGlossDiag)" />
        <ellipse
          cx={display.x + display.w * 0.42}
          cy={display.y + display.h * 0.72}
          rx={display.w * 0.34}
          ry={display.h * 0.12}
          fill="#FFFFFF"
          opacity="0.06"
        />
      </g>

      <g
        id="hero-mac-L13"
        transform={`translate(${hexTx} ${hexTy}) scale(${hexScale})`}
        filter="url(#heroMacHexStamp)"
      >
        <path d={BRAND_HEX_PATH} fill="#D4CEC4" stroke="none" />
      </g>

      <g id="hero-mac-L14" filter="url(#heroMacFloppyInset)">
        <rect
          x={SPEC.floppy.x}
          y={SPEC.floppy.y - 4}
          width={SPEC.floppy.w}
          height={SPEC.floppy.h + 8}
          rx={SPEC.floppy.h / 2 + 4}
          fill="#C4BDB2"
        />
        <rect
          x={SPEC.floppy.x + 2}
          y={SPEC.floppy.y - 2}
          width={SPEC.floppy.w - 4}
          height={3}
          rx={1}
          fill="#FFFFFF"
          opacity="0.22"
        />
        <rect
          x={SPEC.floppy.x + 8}
          y={SPEC.floppy.y + 1}
          width={SPEC.floppy.w - 16}
          height={SPEC.floppy.h - 2}
          rx={5}
          fill="#2A2A2A"
        />
        <rect
          x={SPEC.floppy.x + 20}
          y={SPEC.floppy.y + SPEC.floppy.h / 2 - 0.75}
          width={SPEC.floppy.w - 46}
          height={1.5}
          rx={0.75}
          fill="#9A9A9A"
        />
        <rect
          x={SPEC.floppy.x + SPEC.floppy.w - 20}
          y={SPEC.floppy.y + SPEC.floppy.h / 2 - 1}
          width={3}
          height={2}
          rx={0.5}
          fill="#6A6A6A"
        />
        <rect
          x={SPEC.floppy.x + SPEC.floppy.w - 20}
          y={SPEC.floppy.y + SPEC.floppy.h / 2 - 1}
          width={3}
          height={1}
          fill="#B0B0B0"
          opacity="0.5"
        />
        <circle
          cx={SPEC.floppy.x + SPEC.floppy.w - 7}
          cy={SPEC.floppy.y + SPEC.floppy.h / 2}
          r={2}
          fill="#1A1A1A"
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