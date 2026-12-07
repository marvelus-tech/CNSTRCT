import Link from "next/link";
import { BusinessOsMacHero } from "@/components/business-os-mac-hero";
import { BusinessHexMark } from "@/components/business-hex-mark";
import { Button } from "@/components/ui/button";
import { isHeroMacLockupEnabled } from "@/lib/hero-mac-lockup";

function HeroGradientLockup() {
  return (
    <div className="hero-overlap-brand-stack">
      <div className="hero-overlap-brand-core">
        <h1 className="hero-overlap-brand hero-gradient-brand">BizOS</h1>
        <div className="hero-overlap-hex" aria-hidden="true">
          <BusinessHexMark
            className="hero-overlap-hex__mark"
            shapeClassName="hero-brandmark__shape"
            aria-hidden
          />
        </div>
      </div>
      <div className="hero-overlap-hex-spacer" aria-hidden="true" />
    </div>
  );
}

function HeroMacLockup() {
  return (
    <div className="hero-overlap-brand-stack hero-overlap-brand-stack--mac">
      <div className="hero-mac-wrap">
        <BusinessOsMacHero />
      </div>
      <div className="hero-overlap-hex-spacer hero-overlap-hex-spacer--mac" aria-hidden="true" />
    </div>
  );
}

export function LandingHero() {
  const useMacLockup = isHeroMacLockupEnabled();

  return (
    <section
      className="landing-hero-viewport bg-card px-4 pb-10 pt-6 sm:px-5 sm:pb-14 sm:pt-8 md:px-10 md:pb-16 md:pt-12"
      aria-label="BizOS introduction"
      data-hero-lockup={useMacLockup ? "mac" : "gradient"}
    >
      <div className="rise mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <div className="hero-overlap-stage">
          {useMacLockup ? <HeroMacLockup /> : <HeroGradientLockup />}
        </div>
        <div className="hero-overlap-copy-stack w-full max-w-lg shrink-0">
          <p className="text-base font-normal leading-[1.55] text-muted sm:text-lg sm:leading-[1.6]">
            Start a custom biz with AI working on your behalf from day one.
          </p>
          <div className="mt-8 flex justify-center">
            <Button size="lg" asChild>
              <Link href="/triage">Start a BIZ</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}