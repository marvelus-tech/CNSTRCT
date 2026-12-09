import type { CSSProperties } from "react";
import { VT323 } from "next/font/google";
import { HERO_COMPUTER_INTRINSIC, HERO_COMPUTER_SRC } from "@/lib/hero-computer-asset";
import { cn } from "@/lib/utils";

/** Same terminal face as the hero glass. One weight. */
const crtTerminalFace = VT323({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

type LandingComputerMarkProps = {
  className?: string;
  /**
   * Active step's 3-stop fill. Only the operating loop passes this.
   * Founding team and the orbit hub do not get this wash.
   */
  screenStops?: readonly [string, string, string];
  /**
   * Phosphor "bizOS" on this cutout's glass. Connectors orbit hub only.
   */
  crtTerminal?: boolean;
};

/**
 * Beige computer cutout, locked to the old hex box (viewBox 100×108.36).
 * The image is taller than that box, so it is contained and centered.
 * Width classes on the caller stay the layout size.
 */
export function LandingComputerMark({
  className,
  screenStops,
  crtTerminal = false,
}: LandingComputerMarkProps) {
  const screenStyle = screenStops
    ? ({
        "--flow-screen-0": screenStops[0],
        "--flow-screen-1": screenStops[1],
        "--flow-screen-2": screenStops[2],
      } as CSSProperties)
    : undefined;

  return (
    <div className={cn("landing-computer-mark", className)} aria-hidden="true">
      <div className="landing-computer-mark__frame">
        {/* Same public WebP as the hero. Already small; no next/image loader. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="landing-computer-mark__img"
          src={HERO_COMPUTER_SRC}
          alt=""
          width={HERO_COMPUTER_INTRINSIC.width}
          height={HERO_COMPUTER_INTRINSIC.height}
          aria-hidden
          decoding="async"
        />
        {screenStyle ? (
          <span className="landing-computer-mark__screen" style={screenStyle} aria-hidden="true" />
        ) : null}
        {crtTerminal ? (
          <div
            className={`hero-crt-terminal connectors-orbit-crt ${crtTerminalFace.className}`}
            aria-hidden="true"
          >
            bizOS
            <span className="hero-crt-terminal__cursor" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
