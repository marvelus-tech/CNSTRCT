"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DottedArrowBack } from "@/components/ui/dotted-arrow-back";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Wordmark } from "@/components/wordmark";
import { QUESTIONS } from "@/lib/questions";
import {
  clearTriageDraft,
  draftToProfileBody,
  loadTriageDraft,
  saveTriageDraft,
  type TriageDraft,
} from "@/lib/triage-draft";
import { useAuthStatus } from "@/lib/use-auth-status";
import { TriageMatchingSplash } from "@/components/triage-matching-splash";
import { cn } from "@/lib/utils";
import { geoPrefillForTriage } from "@/lib/geo";
import { marketForCountry } from "@/lib/market";

type TriagePhase = "questions" | "matching";

function TriageStepProgress({ step, total }: { step: number; total: number }) {
  const pct = total <= 1 ? 100 : Math.round(((step + 1) / total) * 100);
  return (
    <div className="triage-step-progress" aria-label={`Question ${step + 1} of ${total}`}>
      <div className="triage-step-progress__track">
        <div className="triage-step-progress__fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="triage-step-progress__label">
        Step {step + 1} of {total}
      </p>
    </div>
  );
}

export function TriageFlow({
  magicLinkEnabled = false,
  initialSignedIn,
}: {
  magicLinkEnabled?: boolean;
  initialSignedIn?: boolean;
}) {
  const signedIn = useAuthStatus(initialSignedIn);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<TriageDraft>({});
  const [error, setError] = useState("");
  const [magic, setMagic] = useState("");
  const [magicNote, setMagicNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [phase, setPhase] = useState<TriagePhase>("questions");
  const [geoNote, setGeoNote] = useState("");
  const question = QUESTIONS[step]!;
  const ready = valueOkForQuestion(question, draft);

  useEffect(() => {
    if (searchParams.get("intent") === "new") {
      clearTriageDraft();
      setDraft({});
      setStep(0);
      setPhase("questions");
      return;
    }
    const stored = loadTriageDraft();
    if (stored) setDraft(stored);
  }, [searchParams]);

  useEffect(() => {
    if (Object.keys(draft).length > 0) saveTriageDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (question.kind !== "location" || draft.country) return;
    let cancelled = false;
    void fetch("/api/geo")
      .then((res) => (res.ok ? res.json() : null))
      .then((geo) => {
        if (cancelled || !geo) return;
        const prefill = geoPrefillForTriage(geo);
        if (!prefill || draft.country) return;
        setDraft((current) => ({
          ...current,
          country: current.country || prefill.country,
          location: current.location || prefill.city,
          currency: current.currency || prefill.currency,
          timezone: current.timezone || prefill.timezone,
        }));
        setGeoNote(
          prefill.city
            ? "We guessed your city from your connection. Change country or city anytime to launch in another market."
            : "We guessed your country from your connection. Pick a city and change country anytime to launch elsewhere.",
        );
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [question.kind, draft.country]);

  function buttonLabel() {
    if (saving) return "Saving";
    const optionalEmpty = "optional" in question && question.optional && !(draft[question.id] ?? "").trim();
    if (optionalEmpty) return "Skip";
    if (step === QUESTIONS.length - 1) return "See your options";
    return "Continue";
  }

  async function finish(next: TriageDraft) {
    setSaving(true);
    setError("");
    saveTriageDraft(next);
    const session = await fetch("/api/session");
    const querySuffix = session.ok ? "?from=command-center" : "";
    const previewRes = await fetch("/api/opportunities/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draftToProfileBody(next)),
    });
    if (previewRes.ok) {
      const preview = (await previewRes.json()) as { consultationMode?: string };
      if (preview.consultationMode === "redirect") {
        setSaving(false);
        const params = new URLSearchParams({ source: "triage" });
        if (session.ok) params.set("from", "command-center");
        router.push(`/consultation?${params.toString()}`);
        return;
      }
    }
    setSaving(false);
    router.push(`/opportunities${querySuffix}`);
  }

  async function next() {
    if (!ready) {
      setError("Add an answer to continue.");
      return;
    }
    setError("");
    if (step === QUESTIONS.length - 1) {
      saveTriageDraft(draft);
      setPhase("matching");
      return;
    }
    setStep((current) => current + 1);
  }

  async function sendMagic(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/auth/magic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: magic }),
    });
    const json = (await response.json()) as { error?: string; ok?: boolean };
    setMagicNote(json.ok ? "Check that inbox for the link." : json.error || "Magic link is not configured. Use Log in from the home page.");
  }

  if (phase === "matching") {
    return (
      <div className="min-h-full bg-background">
        <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <Wordmark />
          <p className="hud-readout shrink-0 text-muted">Matching</p>
        </header>
        <main className="mx-auto w-full max-w-xl pb-[max(2rem,env(safe-area-inset-bottom))] sm:min-h-[70vh]">
          <TriageMatchingSplash draft={draft} onDone={() => void finish(draft)} />
        </main>
      </div>
    );
  }

  const showInlineSignIn = magicLinkEnabled && signedIn === false && step === QUESTIONS.length - 1;

  return (
    <div className="min-h-full bg-background">
      <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <Wordmark />
        {signedIn === false ? (
          <Link href="/login?next=/triage" className="text-sm font-medium text-muted hover:text-foreground">
            Sign in
          </Link>
        ) : null}
      </header>
      <main className="triage-main mx-auto flex w-full max-w-xl flex-col justify-start px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:min-h-[70vh] sm:justify-center sm:px-5 sm:pb-16 sm:pt-6">
        <section className="auth-shell-card w-full rounded-2xl p-6 sm:p-8" aria-label="Triage questions">
          <TriageStepProgress step={step} total={QUESTIONS.length} />
          <div key={step} className="triage-step rise mt-6">
            <h1 className="text-[1.65rem] font-semibold leading-snug tracking-[-0.03em] sm:text-4xl sm:leading-tight">
              {question.prompt}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{question.hint}</p>
            <div className="mt-8 grid gap-3">
            {question.kind === "text" ? (
              <Textarea
                value={draft[question.id] ?? ""}
                placeholder={question.placeholder}
                onChange={(event) => setDraft({ ...draft, [question.id]: event.target.value })}
              />
            ) : null}
            {question.kind === "location" ? (
              <>
                {geoNote ? <p className="text-xs leading-relaxed text-muted">{geoNote}</p> : null}
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium text-foreground">Country</span>
                  <select
                    className="h-11 w-full rounded-xl border border-[var(--surface-border)] bg-white px-3 text-sm text-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                    value={draft.country ?? ""}
                    onChange={(event) => {
                      const country = event.target.value;
                      const market = marketForCountry(country);
                      setDraft({
                        ...draft,
                        country,
                        currency: market.currency,
                        timezone: market.defaultTimezone,
                      });
                      setGeoNote("");
                    }}
                  >
                    <option value="">Select country</option>
                    {question.countryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium text-foreground">City or region</span>
                  <Input
                    value={draft.location ?? ""}
                    placeholder={question.cityPlaceholder}
                    onChange={(event) => setDraft({ ...draft, location: event.target.value })}
                  />
                </label>
              </>
            ) : null}
            {question.kind === "choice"
              ? question.options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDraft({ ...draft, [question.id]: option.value })}
                    className={cn(
                      "choice-tile motion-reduce:transition-none",
                      draft[question.id] === option.value && "choice-tile--selected",
                    )}
                  >
                    {option.label}
                  </button>
                ))
              : null}
            {question.kind === "idea" ? (
              <>
                {["yes", "no"].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDraft({ ...draft, hasIdea: value })}
                    className={cn(
                      "choice-tile motion-reduce:transition-none",
                      draft.hasIdea === value && "choice-tile--selected",
                    )}
                  >
                    {value === "yes" ? "Yes, I have one" : "Not yet"}
                  </button>
                ))}
                {draft.hasIdea === "yes" ? (
                  <Input
                    value={draft.ideaText ?? ""}
                    placeholder="A cookie stand"
                    onChange={(event) => setDraft({ ...draft, ideaText: event.target.value })}
                  />
                ) : null}
              </>
            ) : null}
            </div>
            {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
            {!ready && !error ? (
              <p className="mt-3 text-xs text-muted">Choose or type an answer to enable Continue.</p>
            ) : null}
            <div className="triage-footer mt-8 flex w-full items-center justify-between gap-3 border-t border-[var(--surface-border)] pt-6">
              <span className="inline-flex shrink-0 items-center p-[6px]">
                <DottedArrowBack
                  type="button"
                  className="!px-2 sm:!px-6"
                  disabled={step === 0}
                  onClick={() => setStep((current) => current - 1)}
                />
              </span>
              <Button
                type="button"
                className="min-w-[8.5rem] shrink"
                onClick={() => void next()}
                disabled={saving || !ready}
                aria-disabled={saving || !ready}
              >
                {buttonLabel()}
              </Button>
            </div>
          </div>
          {showInlineSignIn ? (
            <form
              onSubmit={sendMagic}
              className="mt-8 grid gap-3 border-t border-[var(--surface-border)] pt-6 text-sm text-muted"
            >
              <p>Save progress: sign in with a one-time email link before you pick a path.</p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                <Input
                  type="email"
                  value={magic}
                  placeholder="you@example.com"
                  className="w-full min-w-0"
                  onChange={(event) => setMagic(event.target.value)}
                  required
                />
                <Button type="submit" variant="outline" className="w-full shrink-0 sm:w-auto">
                  Email me
                </Button>
              </div>
              {magicNote ? <p role="status">{magicNote}</p> : null}
            </form>
          ) : null}
        </section>
      </main>
    </div>
  );
}

function valueOkForQuestion(
  question: (typeof QUESTIONS)[number],
  draft: TriageDraft,
) {
  if (question.kind === "idea") return draft.hasIdea === "yes" || draft.hasIdea === "no";
  if (question.kind === "choice") return Boolean(draft[question.id]);
  if (question.kind === "location") {
    return Boolean(draft.country) && (draft.location ?? "").trim().length > 1;
  }
  if ("optional" in question && question.optional) return true;
  return (draft[question.id] ?? "").trim().length > 1;
}