"use client";

import { useId, useMemo } from "react";
import { BusinessHexMark } from "@/components/business-hex-mark";

type GradientHexMarkProps = {
  gradientIdPrefix?: string;
};

export function GradientHexMark({ gradientIdPrefix = "matching-hex-gradient" }: GradientHexMarkProps) {
  const rawId = useId();
  const gradientId = useMemo(
    () => `${gradientIdPrefix}-${rawId.replace(/:/g, "")}`,
    [gradientIdPrefix, rawId],
  );

  return (
    <BusinessHexMark
      className="matching-splash-hex"
      shapeClassName="matching-splash-hex__shape"
      shapeStyle={{ fill: `url(#${gradientId})` }}
      aria-hidden
      defs={
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%" gradientUnits="userSpaceOnUse">
          <stop offset="0%" className="matching-splash-hex__stop matching-splash-hex__stop--a" />
          <stop offset="35%" className="matching-splash-hex__stop matching-splash-hex__stop--b" />
          <stop offset="68%" className="matching-splash-hex__stop matching-splash-hex__stop--c" />
          <stop offset="100%" className="matching-splash-hex__stop matching-splash-hex__stop--d" />
        </linearGradient>
      }
    />
  );
}