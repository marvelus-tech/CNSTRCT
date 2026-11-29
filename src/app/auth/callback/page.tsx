"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { hashHasSupabaseAccessToken, parseSupabaseAuthHash } from "@/lib/auth-session-bridge";
import { Wordmark } from "@/components/wordmark";

function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [note, setNote] = useState("");
  const [bridging, setBridging] = useState(false);
  const tokenHash = params.get("token_hash");
  const type = params.get("type") || "magiclink";

  async function finish() {
    const response = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tokenHash, type }),
    });
    const json = (await response.json()) as { error?: string };
    if (!response.ok) {
      setNote(json.error || "That link could not be verified.");
      return;
    }
    const next = params.get("next") || "/command-center";
    router.push(next.startsWith("/") ? next : "/command-center");
  }

  useEffect(() => {
    if (typeof window === "undefined" || tokenHash) return;
    if (!hashHasSupabaseAccessToken(window.location.hash)) return;
    void (async () => {
      setBridging(true);
      const { accessToken, refreshToken } = parseSupabaseAuthHash(window.location.hash);
      if (!accessToken) {
        setBridging(false);
        return;
      }
      const response = await fetch("/api/auth/bridge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ accessToken, refreshToken }),
      });
      const json = (await response.json()) as { error?: string };
      if (!response.ok) {
        setBridging(false);
        setNote(json.error || "That link could not be verified.");
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        return;
      }
      const next = params.get("next") || "/command-center";
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      router.replace(next.startsWith("/") ? next : "/command-center");
    })();
  }, [params, router, tokenHash]);

  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <Wordmark />
      <h1 className="mt-8 text-4xl font-semibold tracking-tight">Magic link</h1>
      <p className="mt-4 text-muted">
        Supabase can email a sign-in link when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set. The email template should send people here with token_hash and type. Without those keys, use the demo session from Start.
      </p>
      {bridging ? <p className="mt-6 text-sm text-muted">Signing you in…</p> : null}
      {tokenHash ? (
        <Button className="mt-6" type="button" onClick={() => void finish()}>
          Finish sign-in
        </Button>
      ) : null}
      {!tokenHash && !bridging ? (
        <p className="mt-6 text-sm text-muted">No token on this visit. That is normal if you opened the help page directly.</p>
      ) : null}
      {note ? <p className="mt-4 text-sm text-danger">{note}</p> : null}
      <p className="mt-8 text-sm">
        <Link href="/triage" className="underline">
          Continue with the demo session
        </Link>
      </p>
    </main>
  );
}

export default function CallbackPage() {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading sign-in.</p>}>
      <CallbackInner />
    </Suspense>
  );
}