"use client";

import { useEffect } from "react";
import { implicitAuthHashRedirectTarget } from "@/lib/auth-hash-redirect";

/** Catches Supabase implicit-flow tokens on any page and hands off to the auth callback bridge. */
export function SupabaseImplicitAuthRedirect() {
  useEffect(() => {
    const target = implicitAuthHashRedirectTarget(
      window.location.pathname,
      window.location.hash,
      window.location.search,
    );
    if (target) window.location.replace(target);
  }, []);
  return null;
}