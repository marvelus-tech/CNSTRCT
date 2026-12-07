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
        className="hero-mac-fallback__side"
        d="M108 36 L124 42 L122 128 L106 122 Z"
      />
      <path
        className="hero-mac-fallback__chassis"
        d="M32 36h68c4 0 8 3.5 8 7.5v44c0 2-1 4-3 5l-14 38c-1 2.5-3.5 4-6 4H47c-2.5 0-5-1.5-6-4l-14-38c-2-1-3-3-3-5V43.5c0-4 4-7.5 8-7.5z"
      />
      <rect className="hero-mac-fallback__bezel" x="48" y="48" width="52" height="52" rx="4" />
      <rect className="hero-mac-fallback__screen" x="54" y="54" width="40" height="40" rx="2" />
    </svg>
  );
}