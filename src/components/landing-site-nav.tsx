"use client";

import Link from "next/link";
import { useAuthStatus } from "@/lib/use-auth-status";

type LandingSiteNavProps = {
  initialSignedIn: boolean;
  /** Homepage marketing header: no triage CTA (hero and FAQ still link to triage). */
  marketingHome?: boolean;
};

export function LandingSiteNav({ initialSignedIn, marketingHome = false }: LandingSiteNavProps) {
  const signedIn = useAuthStatus(initialSignedIn);

  return (
    <nav className="flex items-center gap-4 text-sm">
      {signedIn === false || signedIn === null ? (
        <Link href="/login?next=/command-center" className="text-muted">
          Log in
        </Link>
      ) : (
        <Link href="/command-center" className="text-muted">
          Cmd center
        </Link>
      )}
      <Link href="/blog" className="text-muted">
        Blog
      </Link>
      <Link href="/waitlist" className="text-muted">
        Waitlist
      </Link>
      {!marketingHome ? (
        <Link href="/triage" className="font-medium">
          Start a BIZ
        </Link>
      ) : null}
    </nav>
  );
}