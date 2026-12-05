import { Libre_Bodoni } from "next/font/google";
import {
  CUBE_LEFT_FACE_PATH,
  CUBE_RIGHT_FACE_PATH,
  CUBE_TOP_FACE_PATH,
  CUBE_BIZ_TEXT_LAYOUT,
  CUBE_OS_TEXT_LAYOUT,
  CUBE_WORDMARK_VIEWBOX,
} from "@/lib/brand-cube-geometry";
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
  return (
    <svg
      className={cn(
        "hero-cube-wordmark block",
        libreBodoniItalic.className,
        variant === "compact" && "hero-cube-wordmark--compact",
        className,
      )}
      viewBox={CUBE_WORDMARK_VIEWBOX}
      role="img"
      aria-label={title}
      focusable="false"
      data-testid="hero-cube-wordmark"
    >
      <title>{title}</title>
      <g className="hero-cube-wordmark__faces" fill="#000">
        <path d={CUBE_TOP_FACE_PATH} />
        <path d={CUBE_LEFT_FACE_PATH} />
        <path d={CUBE_RIGHT_FACE_PATH} />
      </g>
      <g className="hero-cube-wordmark__type" fill="#fff">
        <text
          className="hero-cube-wordmark__biz"
          fontSize={CUBE_BIZ_TEXT_LAYOUT.fontSize}
          fontStyle="italic"
          fontWeight={700}
          transform={CUBE_BIZ_TEXT_LAYOUT.transform}
          x={CUBE_BIZ_TEXT_LAYOUT.x}
          y={CUBE_BIZ_TEXT_LAYOUT.y}
        >
          {CUBE_BIZ_TEXT_LAYOUT.text}
        </text>
        <text
          className="hero-cube-wordmark__os"
          fontSize={CUBE_OS_TEXT_LAYOUT.fontSize}
          fontStyle="italic"
          fontWeight={700}
          letterSpacing="0.06em"
          transform={CUBE_OS_TEXT_LAYOUT.transform}
          x={CUBE_OS_TEXT_LAYOUT.x}
          y={CUBE_OS_TEXT_LAYOUT.y}
        >
          {CUBE_OS_TEXT_LAYOUT.text}
        </text>
      </g>
    </svg>
  );
}