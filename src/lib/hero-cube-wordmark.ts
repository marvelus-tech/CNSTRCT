/** Landing hero experiment: isometric Biz OS cube lockup (default off). */
export function isHeroCubeWordmarkEnabled(): boolean {
  const raw = process.env.NEXT_PUBLIC_HERO_CUBE_WORDMARK;
  return raw === "1" || raw === "true";
}