import { HeroMacIcon } from "@/components/hero-mac/hero-mac-icon";
import { cn } from "@/lib/utils";

type BusinessOsMacHeroProps = {
  className?: string;
};

/** Hero centerpiece: inline skeuomorphic SVG (generic hardware, retro stripe screen). */
export function BusinessOsMacHero({ className }: BusinessOsMacHeroProps) {
  return (
    <div
      className={cn("hero-mac-shell", className)}
      data-testid="hero-mac-lockup"
      data-hero-mac-ready="true"
      role="img"
      aria-label="Vintage compact business computer"
    >
      <HeroMacIcon />
    </div>
  );
}