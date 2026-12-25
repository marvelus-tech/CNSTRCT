"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Wordmark } from "@/components/wordmark";
import {
  CONSULTATION_EYEBROW,
  CONSULTATION_FINE_PRINT,
  CONSULTATION_HEADLINE,
  CONSULTATION_LEDE,
  CONSULTATION_SEE_LIVE_PATHS,
  CONSULTATION_SUBMIT_LABEL,
  CONSULTATION_SUBMITTING_LABEL,
  CONSULTATION_SUCCESS_BODY,
  CONSULTATION_SUCCESS_TITLE,
  CONSULTATION_SUMMARY_TITLE,
} from "@/lib/consultation-copy";
import { formspreeConsultationEndpoint } from "@/lib/consultation-formspree";
import {
  draftToProfileBody,
  isTriageDraftComplete,
  loadTriageDraft,
  type TriageDraft,
} from "@/lib/triage-draft";
import { cityOf } from "@/lib/copy";
import { marketForCountry } from "@/lib/market";
import { useAuthStatus } from "@/lib/use-auth-status";

type Step = "form" | "success";

function defaultBusinessGoal(draft: TriageDraft | null): string {
  if (!draft) return "";
  const idea = (draft.ideaText ?? "").trim();
  if (draft.hasIdea === "yes" && idea) return idea;
  const interests = (draft.interests ?? "").trim();
  const skills = (draft.skills ?? "").trim();
  return [interests, skills].filter(Boolean).join(". ");
}

function summaryLines(draft: TriageDraft | null): string[] {
  if (!draft) return [];
  const lines: string[] = [];
  if (draft.country) {
    const market = marketForCountry(draft.country);
    lines.push(`Market: ${draft.location || "city TBD"}, ${market.countryName}`);
  } else if (draft.location) {
    lines.push(`Location: ${draft.location}`);
  }
  if (draft.space) lines.push(`Space: ${draft.space}`);
  if (draft.capital) lines.push(`Budget: ${draft.capital}`);
  if (draft.hasIdea === "yes" && draft.ideaText?.trim()) {
    const snippet = draft.ideaText.trim();
    lines.push(`Idea: ${snippet.length > 120 ? `${snippet.slice(0, 117)}…` : snippet}`);
  } else if (draft.interests?.trim()) {
    lines.push(`Interests: ${draft.interests.trim()}`);
  }
  return lines;
}

export function ConsultationIntakeScreen({ initialSignedIn }: { initialSignedIn?: boolean }) {
  const searchParams = useSearchParams();
  const signedIn = useAuthStatus(initialSignedIn);
  const source = searchParams.get("source")?.trim() || "direct";
  const [draft, setDraft] = useState<TriageDraft | null>(null);
  const [triageSummary, setTriageSummary] = useState("");
  const [step, setStep] = useState<Step>("form");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const [businessGoal, setBusinessGoal] = useState("");

  useEffect(() => {
    const stored = loadTriageDraft();
    setDraft(stored);
    setBusinessGoal(defaultBusinessGoal(stored));
    if (!stored || !isTriageDraftComplete(stored)) {
      setTriageSummary("");
      return;
    }
    void fetch("/api/opportunities/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draftToProfileBody(stored)),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as { triageSummaryForIntake?: string };
        if (json.triageSummaryForIntake) setTriageSummary(json.triageSummaryForIntake);
      })
      .catch(() => undefined);
  }, []);

  const summary = useMemo(() => summaryLines(draft), [draft]);
  const cityLabel = draft?.location ? cityOf(draft.location) : "your area";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(event.currentTarget);
    const honeypot = String(form.get("company_fax") ?? "").trim();
    if (honeypot) {
      setStep("success");
      setStatus("idle");
      return;
    }
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone") || "",
      businessGoal: form.get("businessGoal"),
      triageSummary: form.get("triageSummary") || triageSummary,
      source,
      _subject: "BizOS consultation intake",
    };
    const response = await fetch(formspreeConsultationEndpoint(), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      setStatus("error");
      const json = (await response.json().catch(() => ({}))) as { error?: string };
      setError(json.error || "Could not send your request. Try again in a moment.");
      return;
    }
    setStep("success");
    setStatus("idle");
  }

  return (
    <div className="min-h-full bg-background" data-consultation-step={step === "success" ? "success" : "view"}>
      <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <Wordmark />
        <div className="flex items-center gap-4 text-sm text-muted">
          <Link href="/triage" className="underline">
            Edit answers
          </Link>
          {signedIn ? (
            <Link href="/command-center" className="underline">
              Workspace
            </Link>
          ) : null}
        </div>
      </header>
      <main className="mx-auto w-full max-w-xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-5">
        <p className="hud-readout text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">{CONSULTATION_EYEBROW}</p>
        <h1 className="rise mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {step === "success" ? CONSULTATION_SUCCESS_TITLE : CONSULTATION_HEADLINE}
        </h1>
        <p className="rise mt-3 text-sm leading-6 text-muted" style={{ animationDelay: "40ms" }}>
          {step === "success" ? CONSULTATION_SUCCESS_BODY : CONSULTATION_LEDE}
        </p>

        {step === "success" ? (
          <p className="mt-8 text-sm" role="status">
            <Link href="/opportunities" className="underline">
              {CONSULTATION_SEE_LIVE_PATHS}
            </Link>
          </p>
        ) : (
          <>
            {summary.length > 0 ? (
              <section
                className="rise mt-8 rounded border border-border p-5"
                style={{ animationDelay: "80ms" }}
                aria-labelledby="consultation-summary-heading"
              >
                <h2 id="consultation-summary-heading" className="text-sm font-medium text-foreground">
                  {CONSULTATION_SUMMARY_TITLE}
                </h2>
                <p className="mt-1 text-xs text-muted">Near {cityLabel}. You can change answers anytime.</p>
                <ul className="mt-3 grid gap-2 text-sm text-muted">
                  {summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            <form
              className="rise mt-8 grid gap-4"
              style={{ animationDelay: "120ms" }}
              onSubmit={onSubmit}
              data-consultation-step="submit"
            >
              <input type="text" name="company_fax" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden />
              <input type="hidden" name="triageSummary" value={triageSummary} />
              <input type="hidden" name="source" value={source} readOnly />
              <label className="grid gap-1 text-sm">
                Name
                <Input name="name" required minLength={2} maxLength={80} autoComplete="name" />
              </label>
              <label className="grid gap-1 text-sm">
                Email
                <Input name="email" type="email" required autoComplete="email" />
              </label>
              <label className="grid gap-1 text-sm">
                Phone <span className="text-muted">(optional)</span>
                <Input name="phone" type="tel" autoComplete="tel" inputMode="tel" />
              </label>
              <label className="grid gap-1 text-sm">
                What are you trying to build?
                <Textarea
                  name="businessGoal"
                  required
                  minLength={20}
                  maxLength={2000}
                  rows={5}
                  value={businessGoal}
                  onChange={(event) => setBusinessGoal(event.target.value)}
                />
              </label>
              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? CONSULTATION_SUBMITTING_LABEL : CONSULTATION_SUBMIT_LABEL}
              </Button>
              <p className="text-xs leading-5 text-muted">{CONSULTATION_FINE_PRINT}</p>
              {error ? (
                <p className="text-sm text-danger" role="alert">
                  {error}
                </p>
              ) : (
                <p className="min-h-5 text-sm" role="status" />
              )}
            </form>

            <p className="mt-6 text-sm text-muted">
              <Link href="/opportunities" className="underline">
                {CONSULTATION_SEE_LIVE_PATHS}
              </Link>
            </p>
          </>
        )}
      </main>
    </div>
  );
}