"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountIdentityCard } from "@/components/command-center/account-identity-card";
import { Button } from "@/components/ui/button";

export function AccountTab({
  onGoToBusinesses,
}: {
  onGoToBusinesses: () => void;
}) {
  const [authModeLabel, setAuthModeLabel] = useState("Loading…");
  const [email, setEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/auth/status");
      const json = (await response.json()) as { authMode?: string; user?: { email: string } | null };
      if (json.authMode === "supabase") {
        setAuthModeLabel("Supabase magic link");
        setEmail(json.user?.email ?? null);
      } else {
        setAuthModeLabel("Demo session cookie");
        setEmail(null);
      }
      setAuthLoading(false);
    })();
  }, []);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/sign-out", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-6">
      <AccountIdentityCard email={email} emailLoading={authLoading} />
      <div>
        <p className="text-sm leading-6 text-muted">
          Triage answers live on each business card in the Businesses tab, not on this account page.
        </p>
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={onGoToBusinesses}>
          Go to Businesses
        </Button>
      </div>
      <dl className="divide-y divide-border border border-border bg-card">
        <div className="grid gap-1 px-4 py-3 sm:grid-cols-[140px_1fr]">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Auth</dt>
          <dd className="text-sm text-foreground">{authModeLabel}</dd>
        </div>
      </dl>
      <div className="flex flex-col gap-4">
        <Button variant="outline" disabled={signingOut} onClick={() => void signOut()}>
          {signingOut ? "Signing out…" : "Sign out"}
        </Button>
        <div className="flex flex-col gap-2">
          <Link href="/product-flow" className="text-sm text-muted underline">
            How BizOS works
          </Link>
          <Link href="/" className="text-sm text-muted underline">
            Back to marketing home
          </Link>
        </div>
      </div>
    </div>
  );
}