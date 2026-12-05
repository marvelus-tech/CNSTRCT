"use client";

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

type TriagePhase = "questions" | "matching";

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
  const question = QUESTIONS[step]!;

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

  function buttonLabel() {
    if (saving) return "Saving";
    const optionalEmpty = "optional" in question && question.optional && !(draft[question.id] ?? "").trim();
    if (optionalEmpty) return "Skip";
    if (step === QUESTIONS.length - 1) return "See your options";
    return "Continue";
  }

  function valueOk() {
    if (question.kind === "idea") return draft.hasIdea === "yes" || draft.hasIdea === "no";
    if (question.kind === "choice") return Boolean(draft[question.id]);
    if ("optional" in question && question.optional) return true;
    return (draft[question.id] ?? "").trim().length > 1;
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
    if (!valueOk()) {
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

  return (
    <div className="min-h-full bg-background">
      <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <Wordmark />
        <p className="hud-readout shrink-0 text-muted">
          {step + 1} of {QUESTIONS.length}
        </p>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-col justify-start px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-2 sm:min-h-[70vh] sm:justify-center sm:px-5 sm:pb-16 sm:pt-0">
        <div className="rise">
          <h1 className="text-[1.65rem] font-semibold leading-snug tracking-tight sm:text-4xl sm:leading-tight">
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
            {question.kind === "choice"
              ? question.options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDraft({ ...draft, [question.id]: option.value })}
                    className={cn(
                      "choice-tile rounded-none",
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
                    className={cn("choice-tile rounded-none", draft.hasIdea === value && "choice-tile--selected")}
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
          <div className="mt-8 flex w-full items-center justify-between gap-3">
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
              className="min-w-0 shrink"
              onClick={() => void next()}
              disabled={saving || !valueOk()}
            >
              {buttonLabel()}
            </Button>
          </div>
        </div>
        {magicLinkEnabled && signedIn === false ? (
          <form
            onSubmit={sendMagic}
            className="mt-12 grid gap-3 border-t border-border pt-6 text-sm text-muted sm:mt-16"
          >
            <p>Sign in with a one-time link sent to your email.</p>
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
      </main>
    </div>
  );
}