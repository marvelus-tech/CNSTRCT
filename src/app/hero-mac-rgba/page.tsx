import type { Metadata } from "next";
import { HeroMacRgbaCapture } from "@/app/hero-mac-rgba/capture-client";

export const metadata: Metadata = {
  title: "Hero Mac RGBA capture",
  robots: { index: false, follow: false },
};

/** Internal: transparent WebGL capture for hero PNG generation. */
export default function HeroMacRgbaPage() {
  return <HeroMacRgbaCapture />;
}