import { Libre_Bodoni } from "next/font/google";
import {
  BRAND_HEX_PATH,
  BRAND_HEX_VIEWBOX,
  HEX_BIZ_TEXT_LAYOUT,
  HEX_OS_TEXT_LAYOUT,
  HEX_LEFT_FACE_CLIP_PATH,
  HEX_RIGHT_FACE_CLIP_PATH,
} from "@/lib/brand-hex-wordmark-layout";
import { cn } from "@/lib/utils";

const libreBodoniItalic = Libre_Bodoni({
  subsets: ["latin"],
  weight: ["700"],
  style: ["italic"],
  display: "swap",
});

type BizOsCubeWordmarkProps = {
  className?: string;
  variant?: "default" | "compact";
  title?: string;
};

export function BizOsCubeWordmark({
  className,
  variant = "default",
  title = "Biz OS",
}: BizOsCubeWordmarkProps) {
  const hexClipId = "biz-os-hex-silhouette-clip";
  const leftClipId = "biz-os-hex-left-face-clip";
  const rightClipId = "biz-os-hex-right-face-clip";

  return (
    <svg
      className={cn(
        "hero-cube-wordmark block",
        libreBodoniItalic.className,
        variant === "compact" && "hero-cube-wordmark--compact",
        className,
      )}
      viewBox={BRAND_HEX_VIEWBOX}
      role="img"
      aria-label={title}
      focusable="false"
      data-testid="hero-cube-wordmark"
    >
      <title>{title}</title>
      <defs>
        <clipPath id={hexClipId}>
          <path d={BRAND_HEX_PATH} />
        </clipPath>
        <clipPath id={leftClipId}>
          <path d={HEX_LEFT_FACE_CLIP_PATH} />
        </clipPath>
        <clipPath id={rightClipId}>
          <path d={HEX_RIGHT_FACE_CLIP_PATH} />
        </clipPath>
      </defs>
      <path className="hero-cube-wordmark__shape" d={BRAND_HEX_PATH} fill="#000" />
      <g className="hero-cube-wordmark__type" fill="#fff" clipPath={`url(#${hexClipId})`}>
        <g clipPath={`url(#${leftClipId})`}>
          <text
            className="hero-cube-wordmark__biz"
            fontSize={HEX_BIZ_TEXT_LAYOUT.fontSize}
            fontStyle="italic"
            fontWeight={700}
            transform={HEX_BIZ_TEXT_LAYOUT.transform}
            x={HEX_BIZ_TEXT_LAYOUT.x}
            y={HEX_BIZ_TEXT_LAYOUT.y}
          >
            {HEX_BIZ_TEXT_LAYOUT.text}
          </text>
        </g>
        <g clipPath={`url(#${rightClipId})`}>
          <text
            className="hero-cube-wordmark__os"
            fontSize={HEX_OS_TEXT_LAYOUT.fontSize}
            fontStyle="italic"
            fontWeight={700}
            letterSpacing="0.04em"
            transform={HEX_OS_TEXT_LAYOUT.transform}
            x={HEX_OS_TEXT_LAYOUT.x}
            y={HEX_OS_TEXT_LAYOUT.y}
          >
            {HEX_OS_TEXT_LAYOUT.text}
          </text>
        </g>
      </g>
    </svg>
  );
}