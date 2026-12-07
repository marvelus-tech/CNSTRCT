import Image from "next/image";
import { cn } from "@/lib/utils";

const MAC_HERO_IMAGE = "/hero-mac/biz-os-mini-computer-exact.png";

type BusinessOsMacHeroProps = {
  className?: string;
};

/** Hero centerpiece: RGBA mini computer cutout (reference product, no branding). */
export function BusinessOsMacHero({ className }: BusinessOsMacHeroProps) {
  return (
    <div
      className={cn("hero-mac-shell", className)}
      data-testid="hero-mac-lockup"
      data-hero-mac-ready="true"
      role="img"
      aria-label="Vintage compact business computer"
    >
      <Image
        src={MAC_HERO_IMAGE}
        alt=""
        width={448}
        height={506}
        className="hero-mac hero-mac--png"
        priority
        draggable={false}
      />
    </div>
  );
}