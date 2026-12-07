"use client";

import { MacHeroCanvas } from "@/components/hero-mac/mac-hero-canvas";

export function HeroMacRgbaCapture() {
  return (
    <div
      data-testid="hero-mac-r3f-capture"
      style={{
        width: 640,
        height: 720,
        margin: 0,
        background: "transparent",
      }}
    >
      <MacHeroCanvas reduceMotion />
    </div>
  );
}