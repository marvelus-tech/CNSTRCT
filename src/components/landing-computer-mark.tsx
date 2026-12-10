import type { CSSProperties } from "react";
import { VT323 } from "next/font/google";
import { cn } from "@/lib/utils";

const HERO_COMPUTER_SRC = "/brand/hero-computer.webp";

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
  /** Acquisition typewriter line on the CRT (operating loop wheel). */
  crtLine?: string;
  crtShowCaret?: boolean;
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
  crtLine,
  crtShowCaret = false,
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
          width={419}
          height={480}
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
        {crtLine != null && crtLine.length > 0 ? (
          <div
            className={`hero-crt-terminal operational-flow-crt ${crtTerminalFace.className}`}
            aria-hidden="true"
          >
            {crtLine}
            {crtShowCaret ? <span className="hero-crt-terminal__cursor" /> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
