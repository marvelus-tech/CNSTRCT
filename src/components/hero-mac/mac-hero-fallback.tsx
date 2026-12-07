/** Static hero fallback when prefers-reduced-motion is on (no WebGL). */
export function MacHeroFallback() {
  return (
    <svg
      className="hero-mac hero-mac--fallback"
      viewBox="0 0 160 172"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <ellipse className="hero-mac__ground-shadow" cx="78" cy="165" rx="52" ry="7" />
      <path
        className="hero-mac-fallback__pedestal"
        d="M30 130h82c3.3 0 6 2.7 6 6v5c0 2.2-1.8 4-4 4H28c-2.2 0-4-1.8-4-4v-5c0-3.3 2.7-6 6-6z"
      />
      <path
        className="hero-mac-fallback__side"
        d="M106 32 L126 38 L126 122 L106 116 V32 Z"
      />
      <path
        className="hero-mac-fallback__chassis"
        d="M28 32h74c5.5 0 10 4.5 10 10v78c0 5.5-4.5 10-10 10H28c-5.5 0-10-4.5-10-10V42c0-5.5 4.5-10 10-10z"
      />
      <rect className="hero-mac-fallback__bezel" x="36" y="44" width="68" height="54" rx="5" />
      <rect className="hero-mac-fallback__screen" x="44" y="52" width="52" height="38" rx="2.5" />
      <rect className="hero-mac-fallback__deck" x="42" y="108" width="56" height="12" rx="2" />
    </svg>
  );
}