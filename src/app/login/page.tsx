"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { isOtpExpiredAuthError } from "@/lib/auth-otp-errors";
import { hashHasSupabaseAccessToken, parseSupabaseAuthHash } from "@/lib/auth-session-bridge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { syncTriageFromClient } from "@/lib/triage-sync";
import { Wordmark } from "@/components/wordmark";

function supabaseConfiguredClient() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/command-center";
  const loginError = params.get("error");
  const magicAvailable = useMemo(() => supabaseConfiguredClient(), []);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(loginError ?? "");
  const [sent, setSent] = useState(false);
  const [linkExpired, setLinkExpired] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const expired = isOtpExpiredAuthError(window.location.search, window.location.hash);
    if (expired) {
      setLinkExpired(true);
      setError("");
      if (window.location.hash) {
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      }
      return;
    }
    if (!hashHasSupabaseAccessToken(window.location.hash)) return;

    void (async () => {
      setBusy(true);
      setError("");
      const { accessToken, refreshToken } = parseSupabaseAuthHash(window.location.hash);
      if (!accessToken) return;
      const response = await fetch("/api/auth/bridge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ accessToken, refreshToken }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        setBusy(false);
        setError(json.error || "That link could not be verified.");
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        return;
      }
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      await afterSignIn();
    })();
  }, []);

  async function afterSignIn() {
    if (next.startsWith("/constructing")) {
      const sync = await syncTriageFromClient();
      if (!sync.ok) {
        setBusy(false);
        setError(sync.error || "Signed in but could not save triage answers.");
        return;
      }
    }
    setBusy(false);
    router.replace(next.startsWith("/") ? next : "/command-center");
  }

  async function sendMagicLink() {
    setBusy(true);
    setError("");
    setLinkExpired(false);
    const response = await fetch("/api/auth/magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const json = (await response.json()) as { error?: string };
    if (!response.ok) {
      setBusy(false);
      setError(json.error || "Could not send that link.");
      return;
    }
    setBusy(false);
    setSent(true);
  }

  async function logInDemo() {
    setBusy(true);
    setError("");
    const response = await fetch("/api/auth/demo", { method: "POST" });
    const json = (await response.json()) as { error?: string };
    if (!response.ok) {
      setBusy(false);
      setError(json.error || "Could not sign you in.");
      return;
    }
    await afterSignIn();
  }

  return (
    <div className="min-h-full bg-background">
      <header className="border-b border-[var(--surface-border)] bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 md:px-10">
          <Wordmark />
          <Link href="/" className="text-sm font-medium text-muted hover:text-foreground">
            Home
          </Link>
        </div>
      </header>
      <main className="mx-auto grid min-h-[calc(100dvh-4.5rem)] max-w-5xl items-center gap-10 px-4 py-10 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] sm:px-5 lg:grid-cols-[1fr_minmax(0,26rem)] lg:py-16">
        <div className="hidden lg:block">
          <p className="eyebrow">BizOS</p>
          <h1 className="mt-3 max-w-md text-4xl font-semibold leading-[1.08] tracking-[-0.035em]">
            Your Cmd center for live businesses
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Magic link sign in. No password vault. Open triage, pick a path, and run day-to-day work with Bizzie and
            your specialist crew.
          </p>
        </div>
        <div className="auth-shell-card mx-auto w-full max-w-md p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-[-0.03em] lg:text-3xl">Sign in to build</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            We will email a one-time link. Open it on this device to reach your Cmd center.
          </p>

        {linkExpired && !sent ? (
          <div
            className="mt-8 rounded-xl border border-[var(--surface-border)] bg-well p-5"
            role="status"
            aria-live="polite"
          >
            <p className="font-medium text-foreground">That sign-in link expired</p>
            <p className="mt-2 text-sm text-muted">
              Magic links are only valid for a short time. Enter your email below and we will send a fresh one.
            </p>
            <Button
              className="mt-4 w-full"
              type="button"
              variant="outline"
              disabled={busy || !email.trim()}
              onClick={() => void sendMagicLink()}
            >
              {busy ? "Sending link…" : "Resend magic link"}
            </Button>
          </div>
        ) : null}

        {sent ? (
          <div className="mt-8 rounded-xl border border-[var(--surface-border)] bg-well p-6">
            <p className="font-medium text-foreground">Check your email</p>
            <p className="mt-2 text-sm text-muted">
              We sent a sign-in link to <span className="text-foreground">{email}</span>. Open it on this device to continue.
            </p>
          </div>
        ) : magicAvailable ? (
          <form
            className="mt-8 space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void sendMagicLink();
            }}
          >
            <label className="eyebrow block" htmlFor="email">
              Work email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
            />
            <Button className="w-full" size="lg" type="submit" disabled={busy}>
              {busy ? "Sending link…" : "Send magic link"}
            </Button>
          </form>
        ) : (
          <Button className="mt-10 w-full" size="lg" onClick={() => void logInDemo()} disabled={busy}>
            {busy ? "Signing in…" : "Log in"}
          </Button>
        )}

        {!magicAvailable ? (
          <p className="mt-6 text-center text-xs text-muted">
            Demo sign-in on this host is for local development when email sign-in is not wired.
          </p>
        ) : null}

        {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-full bg-background" />}>
      <LoginForm />
    </Suspense>
  );
}