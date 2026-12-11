"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TEMPLATES } from "@/lib/templates";

const LIVE_VERTICALS = TEMPLATES.filter((item) => item.live);

type Props = {
  defaultSourcePage?: string;
  compact?: boolean;
};

export function WaitlistForm({ defaultSourcePage = "/waitlist", compact = false }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [duplicate, setDuplicate] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(event.currentTarget);
    const honeypot = String(form.get("company_fax") ?? "").trim();
    if (honeypot) {
      setDuplicate(false);
      setStatus("done");
      return;
    }
    const response = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        verticalInterest: form.get("verticalInterest") || "",
        sourcePage: form.get("sourcePage") || defaultSourcePage,
      }),
    });
    const json = (await response.json().catch(() => ({}))) as {
      error?: string;
      duplicate?: boolean;
      ok?: boolean;
    };
    if (!response.ok || !json.ok) {
      setStatus("idle");
      setError(json.error || "Could not save your email. Try again in a moment.");
      return;
    }
    setDuplicate(Boolean(json.duplicate));
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="grid gap-3 text-left">
        <p className="text-lg font-semibold text-foreground">You are on the list</p>
        <p className="text-sm leading-relaxed text-muted">
          {duplicate
            ? "That email was already on the BizOS waitlist. We will reach out when private beta opens for you."
            : "Thanks for joining. We are inviting owners in small batches and will email you when a spot opens."}
        </p>
        <p className="text-sm text-muted">
          Already invited?{" "}
          <Link href="/login?next=/command-center" className="underline">
            Log in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="grid gap-4 text-left">
      <input type="hidden" name="sourcePage" value={defaultSourcePage} />
      <div
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
        aria-hidden
      >
        <label>
          Company fax
          <input name="company_fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {!compact ? (
        <p className="text-sm leading-relaxed text-muted">
          BizOS is in a private beta. Join the waitlist for early access to triage and your founding team in the Cmd
          center.
        </p>
      ) : null}
      <div className="grid gap-2">
        <label className="text-sm font-medium text-foreground" htmlFor="waitlist-email">
          Email
        </label>
        <Input id="waitlist-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium text-foreground" htmlFor="waitlist-vertical">
          Path you are most curious about (optional)
        </label>
        <select
          id="waitlist-vertical"
          name="verticalInterest"
          className="h-10 w-full rounded-none border border-border bg-background px-3 text-sm text-foreground"
          defaultValue=""
        >
          <option value="">Not sure yet</option>
          {LIVE_VERTICALS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Button type="submit" disabled={status === "sending"} className="w-full sm:w-auto">
        {status === "sending" ? "Saving" : "Join waitlist"}
      </Button>
    </form>
  );
}