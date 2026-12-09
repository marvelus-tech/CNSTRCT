import { useId } from "react";
import { cn } from "@/lib/utils";
import {
  GROK_MARK_DISC,
  GROK_MARK_EYES,
  grokMarkEyeGroupTransform,
  grokMarkEyeRectAtHeight,
} from "@/lib/grok-mark-spec";

type GrokHeroDecalProps = {
  size?: number;
  className?: string;
  /** Disc fill behind punched eye holes (default paper white). */
  discFill?: string;
};

/** White disc with eye slots punched via mask — same geometry as authoritative mark. */
export function GrokHeroDecal({
  size = 56,
  className,
  discFill = "#ffffff",
}: GrokHeroDecalProps) {
  const reactId = useId().replace(/:/g, "");
  const maskId = `${reactId}-grok-hero-decal-mask`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden
      focusable="false"
      className={cn("grok-hero-decal", className)}
    >
      <defs>
        <mask id={maskId}>
          <circle
            cx={GROK_MARK_DISC.cx}
            cy={GROK_MARK_DISC.cy}
            r={GROK_MARK_DISC.r}
            fill="white"
          />
          {GROK_MARK_EYES.map((eye) => {
            const geom = grokMarkEyeRectAtHeight(eye, eye.height);
            return (
              <g key={eye.side} transform={grokMarkEyeGroupTransform(eye)}>
                <rect
                  x={geom.x}
                  y={geom.y}
                  width={geom.width}
                  height={geom.height}
                  rx={geom.rx}
                  fill="black"
                />
              </g>
            );
          })}
        </mask>
      </defs>
      <circle
        cx={GROK_MARK_DISC.cx}
        cy={GROK_MARK_DISC.cy}
        r={GROK_MARK_DISC.r}
        fill={discFill}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}