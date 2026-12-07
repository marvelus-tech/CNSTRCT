/** Static hero fallback when prefers-reduced-motion is on (no WebGL). */
export function MacHeroFallback() {
  return (
    <svg
      className="hero-mac hero-mac--fallback"
      viewBox="0 0 120 150"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        className="hero-mac-fallback__pedestal"
        d="M32 120h56c2.2 0 4 1.8 4 4v4H28v-4c0-2.2 1.8-4 4-4z"
      />
      <path
        className="hero-mac-fallback__side"
        d="M78 34 L88 38 L86 112 L76 108 Z"
      />
      <path
        className="hero-mac-fallback__chassis"
        d="M34 32h46c5 0 9 4 9 9v64c0 5-4 9-9 9H34c-5 0-9-4-9-9V41c0-5 4-9 9-9z"
      />
      <rect className="hero-mac-fallback__bezel" x="42" y="44" width="36" height="36" rx="3" />
      <rect className="hero-mac-fallback__screen" x="46" y="48" width="28" height="28" rx="1.5" />
      <rect className="hero-mac-fallback__floppy" x="50" y="88" width="16" height="2.5" rx="0.5" />
      <rect className="hero-mac-fallback__led" x="68" y="88.2" width="4" height="1.5" rx="0.3" />
    </svg>
  );
}