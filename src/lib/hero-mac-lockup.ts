/** Landing hero experiment: Snow White Mac silhouette lockup (default off). */
export function isHeroMacLockupEnabled(): boolean {
  const raw = process.env.NEXT_PUBLIC_HERO_MAC_OS;
  return raw === "1" || raw === "true";
}