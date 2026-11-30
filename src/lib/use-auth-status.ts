"use client";

import { useEffect, useState } from "react";

type AuthStatusPayload = {
  signedIn?: boolean;
};

/**
 * Client hook for `/api/auth/status`. Pass `initialSignedIn` from a server `currentUser()` read to avoid a sign-in UI flash.
 */
export function useAuthStatus(initialSignedIn?: boolean) {
  const [signedIn, setSignedIn] = useState<boolean | null>(
    initialSignedIn === undefined ? null : initialSignedIn,
  );

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const response = await fetch("/api/auth/status");
        if (!response.ok) {
          if (!cancelled) setSignedIn(false);
          return;
        }
        const json = (await response.json()) as AuthStatusPayload;
        if (!cancelled) setSignedIn(Boolean(json.signedIn));
      } catch {
        if (!cancelled) setSignedIn(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return signedIn;
}