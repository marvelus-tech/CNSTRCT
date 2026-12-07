import type { Metadata } from "next";
import { HeroMacIcon } from "@/components/hero-mac/hero-mac-icon";

export const metadata: Metadata = {
  title: "Hero Mac SVG preview",
  robots: { index: false, follow: false },
};

/** Internal QA: render SVG at 1:1 for capture and overlay checks. */
export default function HeroMacSvgPreviewPage() {
  return (
    <div
      data-testid="hero-mac-svg-preview"
      className="flex min-h-svh items-center justify-center bg-card"
    >
      <div
        style={{
          width: 1024,
          height: 1024,
          // QA route only: soft ground for capture (landing hero keeps opacity 0).
          ["--hero-mac-ground-opacity" as string]: "0.1",
        }}
      >
        <HeroMacIcon />
      </div>
    </div>
  );
}