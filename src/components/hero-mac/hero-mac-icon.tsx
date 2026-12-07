import { BRAND_HEX_PATH } from "@/lib/brand-hex-path";
import { cn } from "@/lib/utils";

/**
 * HERO_MAC_ICON_SPEC — see internal/hero-mac-icon-spec.md (reference-skeuo-icon-v2.png).
 * viewBox 0 0 1024 1024; layers L01–L15.
 */
const SPEC = {
  chassis: { x: 355, y: 349, w: 313, h: 366, rx: 59 },
  well: { x: 357, y: 346, w: 309, h: 230, rx: 36 },
  bezel: { x: 399, y: 392, w: 228, h: 167, rx: 22 },
  display: { x: 404, y: 404, w: 217, h: 142, rx: 14 },
  glossH: 59,
  glossApexY: 455,
  floppy: { x: 510, y: 602, w: 122, h: 14 },
  hex: { x: 361, y: 566, w: 79, h: 103 },
} as const;

const STRIPE_COLORS = [
  "#90CB77",
  "#FFBF1F",
  "#FF900D",
  "#E9483E",
  "#964395",
  "#66B7E6",
] as const;

const chassis = SPEC.chassis;
const well = SPEC.well;
const bezel = SPEC.bezel;
const display = SPEC.display;
const stripeH = display.h / 6;
const displayBottom = display.y + display.h;
const chassisBottom = chassis.y + chassis.h;
const hexScale = Math.min(SPEC.hex.w / 100, SPEC.hex.h / 108.36);

type HeroMacIconProps = {
  className?: string;
};

/** Front-facing squircle skeuomorphic computer icon (generic BizOS hex, retro stripes). */
export function HeroMacIcon({ className }: HeroMacIconProps) {
  const glossPath = `M ${display.x} ${display.y} L ${display.x + display.w} ${display.y} L ${display.x + display.w} ${display.y + SPEC.glossH} Q 512 ${SPEC.glossApexY} ${display.x} ${display.y + SPEC.glossH} Z`;

  return (
    <svg
      className={cn("hero-mac hero-mac--svg", className)}
      viewBox="0 0 1024 1024"
      role="presentation"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="heroMacChassis" x1="18%" y1="12%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#F3F0E9" />
          <stop offset="48%" stopColor="#E6E1D6" />
          <stop offset="100%" stopColor="#BDB6A4" />
        </linearGradient>
        <linearGradient id="heroMacChassisRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#7A746C" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="heroMacWellFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C9C2B5" />
          <stop offset="55%" stopColor="#A8A195" />
          <stop offset="100%" stopColor="#8F8980" />
        </linearGradient>
        <linearGradient id="heroMacChinFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E6E1D6" />
          <stop offset="100%" stopColor="#BDB6A4" />
        </linearGradient>
        <linearGradient id="heroMacGloss" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.36" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="heroMacVignette" cx="50%" cy="54%" r="62%">
          <stop offset="52%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.38" />
        </radialGradient>
        <filter id="heroMacChassisExtrude" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="-4" dy="-5" stdDeviation="3.5" floodColor="#F3F0E9" floodOpacity="0.65" />
          <feDropShadow dx="5" dy="6" stdDeviation="4.5" floodColor="#6F6860" floodOpacity="0.32" />
        </filter>
        <filter id="heroMacRecessInset" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="blur" />
          <feOffset dx="2.5" dy="3.5" in="blur" result="offsetBlur" />
          <feComposite in="offsetBlur" in2="SourceAlpha" operator="out" result="inverse" />
          <feFlood floodColor="#2A2620" floodOpacity="0.45" result="color" />
          <feComposite in="color" in2="inverse" operator="in" result="shadow" />
          <feComposite in="shadow" in2="SourceAlpha" operator="in" result="innerShadow" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerShadow" />
          </feMerge>
        </filter>
        <filter id="heroMacDeboss" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
          <feOffset dy="2.2" in="blur" result="offDown" />
          <feComposite in="offDown" in2="SourceAlpha" operator="out" result="innerDown" />
          <feFlood floodColor="#6F6860" floodOpacity="0.5" result="tone" />
          <feComposite in="tone" in2="innerDown" operator="in" result="shadow" />
          <feOffset dy="-1.4" in="SourceAlpha" result="offUp" />
          <feGaussianBlur in="offUp" stdDeviation="0.9" result="blurUp" />
          <feComposite in="blurUp" in2="SourceAlpha" operator="out" result="innerUp" />
          <feFlood floodColor="#F3F0E9" floodOpacity="0.4" result="hi" />
          <feComposite in="hi" in2="innerUp" operator="in" result="highlight" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="highlight" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="heroMacFloppyInset" x="-50%" y="-120%" width="200%" height="340%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="blur" />
          <feOffset dy="1.5" in="blur" result="off" />
          <feComposite in="off" in2="SourceAlpha" operator="out" result="inverse" />
          <feFlood floodColor="#1A1A1A" floodOpacity="0.55" result="color" />
          <feComposite in="color" in2="inverse" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shadow" />
          </feMerge>
        </filter>
        <clipPath id="heroMacDisplayClip">
          <rect
            x={display.x}
            y={display.y}
            width={display.w}
            height={display.h}
            rx={display.rx}
            ry={display.rx}
          />
        </clipPath>
        <clipPath id="heroMacGlossClip">
          <path d={glossPath} />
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
      </defs>

      <g id="hero-mac-L01" clipPath="url(#heroMacChassisClip)">
        <ellipse
          cx={chassis.x + chassis.w / 2}
          cy={chassisBottom + 18}
          rx={chassis.w * 0.42}
          ry={16}
          fill="#222222"
          opacity="var(--hero-mac-ground-opacity, 0.06)"
        />
      </g>

      <g id="hero-mac-L02" filter="url(#heroMacChassisExtrude)">
        <rect
          x={chassis.x}
          y={chassis.y}
          width={chassis.w}
          height={chassis.h}
          rx={chassis.rx}
          ry={chassis.rx}
          fill="url(#heroMacChassis)"
        />
      </g>

      <g id="hero-mac-L03">
        <rect
          x={chassis.x}
          y={chassis.y}
          width={chassis.w}
          height={chassis.h}
          rx={chassis.rx}
          ry={chassis.rx}
          fill="url(#heroMacChassisRim)"
          opacity="0.72"
        />
      </g>

      <g id="hero-mac-L04">
        <rect
          x={chassis.x + 4}
          y={chassis.y + 4}
          width={chassis.w - 8}
          height={chassis.h - 8}
          rx={chassis.rx - 4}
          ry={chassis.rx - 4}
          fill="none"
          stroke="#FFFDF8"
          strokeWidth="2.2"
          opacity="0.38"
        />
        <rect
          x={chassis.x + 6}
          y={chassis.y + 6}
          width={chassis.w - 12}
          height={chassis.h - 12}
          rx={chassis.rx - 6}
          ry={chassis.rx - 6}
          fill="none"
          stroke="#6F6860"
          strokeWidth="1.5"
          opacity="0.16"
        />
      </g>

      <g id="hero-mac-L05" filter="url(#heroMacRecessInset)">
        <rect
          x={well.x}
          y={well.y}
          width={well.w}
          height={well.h}
          rx={well.rx}
          ry={well.rx}
          fill="url(#heroMacWellFill)"
        />
      </g>

      <g id="hero-mac-L06">
        <rect
          x={well.x + 5}
          y={well.y + well.h - 14}
          width={well.w - 10}
          height={8}
          rx={3}
          fill="none"
          stroke="#E6E1D6"
          strokeWidth="1.2"
          opacity="0.45"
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
          fill="#1A1A1A"
        />
        <rect
          x={bezel.x + 2}
          y={bezel.y + 2}
          width={bezel.w - 4}
          height={bezel.h - 4}
          rx={bezel.rx - 2}
          ry={bezel.rx - 2}
          fill="none"
          stroke="#3A3834"
          strokeWidth="1"
          opacity="0.5"
        />
      </g>

      <g id="hero-mac-L08-L09" clipPath="url(#heroMacDisplayClip)">
        {STRIPE_COLORS.map((fill, i) => (
          <rect
            key={fill}
            x={display.x}
            y={display.y + i * stripeH}
            width={display.w}
            height={i === 5 ? stripeH + 0.5 : stripeH}
            fill={fill}
            className={`hero-mac__stripe hero-mac__stripe--${i + 1}`}
          />
        ))}
      </g>

      <g id="hero-mac-L10" clipPath="url(#heroMacDisplayClip)">
        <rect
          x={display.x}
          y={display.y}
          width={display.w}
          height={display.h}
          rx={display.rx}
          fill="url(#heroMacVignette)"
        />
      </g>

      <g id="hero-mac-L11" clipPath="url(#heroMacGlossClip)">
        <rect
          x={display.x}
          y={display.y}
          width={display.w}
          height={display.h}
          fill="url(#heroMacGloss)"
        />
      </g>

      <g id="hero-mac-L12" clipPath="url(#heroMacChassisClip)">
        <rect
          x={chassis.x + 8}
          y={displayBottom - 6}
          width={chassis.w - 16}
          height={chassisBottom - displayBottom + 10}
          rx={28}
          fill="url(#heroMacChinFill)"
          opacity="0.35"
        />
      </g>

      <g id="hero-mac-L13" transform={`translate(${SPEC.hex.x} ${SPEC.hex.y}) scale(${hexScale})`} filter="url(#heroMacDeboss)">
        <path d={BRAND_HEX_PATH} fill="#BDB6A4" stroke="#968676" strokeWidth="1.1" opacity="0.95" />
      </g>

      <g id="hero-mac-L14" filter="url(#heroMacFloppyInset)">
        <rect
          x={SPEC.floppy.x}
          y={SPEC.floppy.y - 3}
          width={SPEC.floppy.w}
          height={SPEC.floppy.h + 6}
          rx={SPEC.floppy.h / 2 + 3}
          fill="#C9C2B5"
        />
        <rect
          x={SPEC.floppy.x + 6}
          y={SPEC.floppy.y + 2}
          width={SPEC.floppy.w - 12}
          height={SPEC.floppy.h - 4}
          rx={4}
          fill="#1A1A1A"
        />
        <rect
          x={SPEC.floppy.x + 14}
          y={SPEC.floppy.y + SPEC.floppy.h / 2 - 1}
          width={SPEC.floppy.w - 38}
          height={2}
          rx={1}
          fill="#E8E2D8"
          opacity="0.7"
        />
        <rect
          x={SPEC.floppy.x + SPEC.floppy.w - 22}
          y={SPEC.floppy.y + 3}
          width={7}
          height={8}
          rx={1.5}
          fill="#3A3834"
        />
        <circle cx={SPEC.floppy.x + SPEC.floppy.w - 8} cy={SPEC.floppy.y + SPEC.floppy.h / 2} r="3" fill="#B8B1A6" />
      </g>

      <g id="hero-mac-L15">
        <path
          d={`M ${bezel.x + 12} ${bezel.y + 8} Q ${bezel.x + bezel.w / 2} ${bezel.y + 4} ${bezel.x + bezel.w - 12} ${bezel.y + 8}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d={`M ${chassis.x + 20} ${chassis.y + 18} Q ${chassis.x + chassis.w / 2} ${chassis.y + 8} ${chassis.x + chassis.w - 20} ${chassis.y + 18}`}
          fill="none"
          stroke="#FFFDF8"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.28"
        />
      </g>
    </svg>
  );
}