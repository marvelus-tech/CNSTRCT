import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const HERO_COMPUTER_SRC = "/brand/hero-computer.webp";

type LandingComputerMarkProps = {
  className?: string;
  /**
   * Active step's 3-stop fill. Only the operating loop passes this.
   * Founding team and the orbit hub stay the plain render.
   */
  screenStops?: readonly [string, string, string];
};

/**
 * Beige computer cutout, locked to the old hex box (viewBox 100×108.36).
 * The image is taller than that box, so it is contained and centered.
 * Width classes on the caller stay the layout size.
 */
export function LandingComputerMark({ className, screenStops }: LandingComputerMarkProps) {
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
      </div>
    </div>
  );
}
