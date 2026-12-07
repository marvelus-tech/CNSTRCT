/** Static hero fallback: same RGBA cutout as capture (reduced-motion parity). */
export function MacHeroFallback() {
  return (
    <img
      className="hero-mac hero-mac--fallback hero-mac--fallback-img"
      src="/hero-mac/biz-os-mini-computer-exact.png"
      alt=""
      draggable={false}
      decoding="async"
    />
  );
}