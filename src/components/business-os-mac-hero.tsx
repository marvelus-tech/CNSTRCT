import { cn } from "@/lib/utils";

type BusinessOsMacHeroProps = {
  className?: string;
};

/** Vintage all-in-one computer silhouette for the landing hero experiment. */
export function BusinessOsMacHero({ className }: BusinessOsMacHeroProps) {
  return (
    <svg
      className={cn("hero-mac", className)}
      viewBox="0 0 120 132"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="BizOS business computer"
      data-testid="hero-mac-lockup"
    >
      <title>BizOS business computer</title>
      {/* Pedestal */}
      <path
        className="hero-mac__pedestal"
        d="M28 118h64c2.2 0 4 1.8 4 4v2c0 1.1-.9 2-2 2H26c-1.1 0-2-.9-2-2v-2c0-2.2 1.8-4 4-4z"
      />
      {/* Depth side plane */}
      <path
        className="hero-mac__side"
        d="M98 34c0-2.2-1.8-4-4-4H86v76h12c2.2 0 4-1.8 4-4V34z"
      />
      {/* Main chassis */}
      <path
        className="hero-mac__chassis"
        d="M22 30c0-4.4 3.6-8 8-8h56c4.4 0 8 3.6 8 8v78c0 4.4-3.6 8-8 8H30c-4.4 0-8-3.6-8-8V30z"
      />
      {/* Screen bay outer bezel */}
      <rect className="hero-mac__bezel" x="32" y="38" width="56" height="44" rx="3" />
      {/* Recessed blank screen */}
      <rect className="hero-mac__screen" x="36" y="42" width="48" height="36" rx="1.5" />
      {/* Inner highlight for depth */}
      <path
        className="hero-mac__screen-highlight"
        d="M36.75 43.5h46.5v1.5H36.75z"
        opacity={0.35}
      />
    </svg>
  );
}