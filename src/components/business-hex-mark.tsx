import type { CSSProperties, ReactNode } from "react";
import { BRAND_HEX_PATH, BRAND_HEX_VIEWBOX } from "@/lib/brand-hex-path";
import { cn } from "@/lib/utils";

type BusinessHexMarkProps = {
  className?: string;
  shapeClassName?: string;
  shapeStyle?: CSSProperties;
  defs?: ReactNode;
  "aria-hidden"?: boolean;
  "aria-label"?: string;
};

export function BusinessHexMark({
  className,
  shapeClassName,
  shapeStyle,
  defs,
  "aria-hidden": ariaHidden,
  "aria-label": ariaLabel = "BizOS business hex",
}: BusinessHexMarkProps) {
  return (
    <svg
      className={cn(className)}
      viewBox={BRAND_HEX_VIEWBOX}
      role={ariaHidden ? undefined : "img"}
      aria-hidden={ariaHidden}
      aria-label={ariaHidden ? undefined : ariaLabel}
      focusable="false"
    >
      {defs}
      <path className={shapeClassName} style={shapeStyle} d={BRAND_HEX_PATH} />
    </svg>
  );
}