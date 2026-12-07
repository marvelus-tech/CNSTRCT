"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { MacHeroFallback } from "@/components/hero-mac/mac-hero-fallback";
import { cn } from "@/lib/utils";

const MacHeroCanvas = dynamic(
  () => import("@/components/hero-mac/mac-hero-canvas").then((mod) => mod.MacHeroCanvas),
  { ssr: false },
);

type BusinessOsMacHeroProps = {
  className?: string;
};

/** Vintage all-in-one hero lockup (React Three Fiber with static fallback). */
export function BusinessOsMacHero({ className }: BusinessOsMacHeroProps) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const reduced = media.matches;
      setReduceMotion(reduced);
      if (reduced) setReady(true);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return (
    <div
      className={cn("hero-mac-shell", className)}
      data-testid="hero-mac-lockup"
      role="img"
      aria-label="BizOS business computer"
      data-hero-mac-ready={ready ? "true" : "false"}
    >
      {reduceMotion ? (
        <MacHeroFallback />
      ) : (
        <MacHeroCanvas reduceMotion={false} onReady={() => setReady(true)} />
      )}
    </div>
  );
}