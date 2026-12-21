import Link from "next/link";
import { Oxanium, VT323 } from "next/font/google";
import { BusinessOsMacHero } from "@/components/business-os-mac-hero";
import { Button } from "@/components/ui/button";
import { isHeroMacLockupEnabled } from "@/lib/hero-mac-lockup";

/** Terminal face for the CRT glass only. One weight. The gradient h1 stays the page name. */
const heroCrtFace = VT323({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

/** Sharper LCD face for the hero primary CTA only. One weight. The CRT stays VT323. */
const heroCtaFace = Oxanium({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

function HeroGradientLockup() {
  return (
    <div className="hero-overlap-brand-stack hero-overlap-brand-stack--computer">
      <div className="hero-overlap-brand-core">
        <h1 className="hero-overlap-brand hero-gradient-brand">BizOS</h1>
        <div className="hero-overlap-hex" aria-hidden="true">
          {/* Frame matches the cutout so the glass overlay scales with the image. */}
          <div className="hero-overlap-hex__screen">
            {/* Decorative cutout. Width is a CSS variable; the file is already a small WebP. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="hero-overlap-hex__mark"
              src="/brand/hero-computer.webp"
              alt=""
              width={419}
              height={480}
              aria-hidden
              decoding="async"
            />
            <div className={`hero-crt-terminal ${heroCrtFace.className}`} aria-hidden="true">
              bizOS<span className="hero-crt-terminal__cursor" />
            </div>
          </div>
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
      className="landing-hero-viewport bg-background px-4 pb-10 pt-6 sm:px-5 sm:pb-14 sm:pt-8 md:px-10 md:pb-16 md:pt-12"
      aria-label="BizOS introduction"
      data-hero-lockup={useMacLockup ? "mac" : "gradient"}
    >
      <div className="rise mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <div className="hero-overlap-stage">
          {useMacLockup ? <HeroMacLockup /> : <HeroGradientLockup />}
        </div>
        <div className="hero-overlap-copy-stack w-full max-w-lg shrink-0">
          <p className="text-base font-normal leading-[1.55] text-muted sm:text-lg sm:leading-[1.6]">
            Start a custom biz with AI working on your behalf from day one. New builds are in a private beta while we
            invite owners in waves.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg" asChild className={`hero-primary-cta ${heroCtaFace.className}`}>
              <Link href="/triage">Start a BIZ</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className={heroCtaFace.className}>
              <Link href="/waitlist">Join waitlist</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}