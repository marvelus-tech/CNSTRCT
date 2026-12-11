"use client";

import Link from "next/link";
import { useAuthStatus } from "@/lib/use-auth-status";

export function LandingSiteNav({ initialSignedIn }: { initialSignedIn: boolean }) {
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
      <Link href="/waitlist" className="text-muted">
        Waitlist
      </Link>
      <Link href="/triage" className="font-medium">
        Start a BIZ
      </Link>
    </nav>
  );
}