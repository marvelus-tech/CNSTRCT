"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ConstructingQueueSplash } from "@/components/constructing-queue-splash";
import { ProvisionProgressStepper } from "@/components/provision-progress-stepper";
import { Button } from "@/components/ui/button";
import type { ProvisionProgress } from "@/lib/agent/provision-progress";
import { Wordmark } from "@/components/wordmark";
import { syncTriageFromClient } from "@/lib/triage-sync";

const STEPS_BY_TEMPLATE: Record<string, readonly string[]> = {
  "home-services": [
    "Blueprint from your answers",
    "Public site and lead form",
    "Your founding bots",
    "Routines and approval cards",
  ],
  "mobile-detailing": [
    "Blueprint from your answers",
    "Public booking page and lead form",
    "Your founding bots",
    "Routines and approval cards",
  ],
};

const MIN_MS = 5000;
const IDEMPOTENCY_STORAGE = "cnstrct.construct.idempotency.v1";
const POLL_MS = 2500;
const RETRY_DEBOUNCE_MS = 3000;

type ProvisionSummary = {
  provisionStatus?: string;
  jobs?: { provider: string; status: string; lastError?: string | null }[];
  progress?: ProvisionProgress;
};

function constructIdempotencyKey(template: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `construct:${template}:${crypto.randomUUID()}`;
  }
  return `construct:${template}:${Date.now()}`;
}

function provisionStatusCopy(status: string | undefined, progress?: ProvisionProgress) {
  if (progress?.headline) return progress.headline;
  switch (status) {
    case "ready":
      return "Your business is ready.";
    case "failed":
      return "Provisioning needs a retry.";
    case "partial":
      return "Some steps need attention.";
    case "provisioning":
      return "Setting up your business.";
    default:
      return "Setting up your business.";
  }
}

function ConstructingInner() {
  const router = useRouter();
  const params = useSearchParams();
  const template = params.get("template") || "home-services";
  const steps = STEPS_BY_TEMPLATE[template] ?? STEPS_BY_TEMPLATE["home-services"]!;
  const [error, setError] = useState("");
  const [paywallCode, setPaywallCode] = useState("");
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [provisionStatus, setProvisionStatus] = useState<string | undefined>();
  const [progress, setProgress] = useState<ProvisionProgress | undefined>();
  const [retrying, setRetrying] = useState(false);

  const pollProvision = useCallback(async (id: string) => {
    const response = await fetch(`/api/businesses/${id}/provision`);
    if (!response.ok) return null;
    return (await response.json()) as ProvisionSummary;
  }, []);

  useEffect(() => {
    if (!businessId) return undefined;
    let cancelled = false;

    const tick = async () => {
      const summary = await pollProvision(businessId);
      if (cancelled || !summary) return;
      setProvisionStatus(summary.provisionStatus);
      setProgress(summary.progress);
      if (summary.provisionStatus === "ready") {
        try {
          sessionStorage.removeItem(IDEMPOTENCY_STORAGE);
        } catch {
          // ignore
        }
        router.replace(`/command-center?new=${businessId}`);
        return;
      }
      if (summary.provisionStatus === "failed" || summary.provisionStatus === "partial") {
        return;
      }
    };

    void tick();
    const interval = window.setInterval(() => void tick(), POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [businessId, pollProvision, router]);

  async function handleRetry() {
    if (!businessId || retrying) return;
    setRetrying(true);
    setError("");
    const started = Date.now();
    try {
      await fetch(`/api/businesses/${businessId}/provision`, { method: "POST" });
      const summary = await pollProvision(businessId);
      setProvisionStatus(summary?.provisionStatus);
      setProgress(summary?.progress);
    } catch {
      setError("Try again failed. Wait a moment and retry.");
    } finally {
      const elapsed = Date.now() - started;
      const wait = Math.max(0, RETRY_DEBOUNCE_MS - elapsed);
      await new Promise((resolve) => window.setTimeout(resolve, wait));
      setRetrying(false);
    }
  }

  useEffect(() => {
    const started = Date.now();
    let cancelled = false;

    async function provision() {
      const sync = await syncTriageFromClient();
      if (!sync.ok) {
        if (!cancelled) setError(sync.error || "Could not save your triage answers.");
        return;
      }

      let idempotencyKey = "";
      try {
        idempotencyKey = sessionStorage.getItem(IDEMPOTENCY_STORAGE) ?? "";
        if (!idempotencyKey) {
          idempotencyKey = constructIdempotencyKey(template);
          sessionStorage.setItem(IDEMPOTENCY_STORAGE, idempotencyKey);
        }
      } catch {
        idempotencyKey = constructIdempotencyKey(template);
      }

      const response = await fetch("/api/business", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({ templateId: template }),
      });
      const json = (await response.json()) as { businessId?: string; error?: string; code?: string };
      const elapsed = Date.now() - started;
      const wait = Math.max(0, MIN_MS - elapsed);
      await new Promise((resolve) => window.setTimeout(resolve, wait));
      if (cancelled) return;
      if (!response.ok || !json.businessId) {
        setError(json.error || "Could not construct this business.");
        setPaywallCode(json.code || "");
        return;
      }
      setBusinessId(json.businessId);
      setProvisionStatus("pending");
    }

    void provision();
    return () => {
      cancelled = true;
    };
  }, [template]);

  const showRetry =
    businessId && (provisionStatus === "failed" || provisionStatus === "partial" || provisionStatus === "provisioning");
  const failedStep = progress?.steps.find((step) => step.state === "failed");
  const showFailedPanel =
    Boolean(businessId) && (provisionStatus === "failed" || provisionStatus === "partial") && failedStep;

  return (
    <div className="min-h-full bg-background">
      <header className="flex items-center justify-between px-5 py-4 md:px-10">
        <Wordmark />
      </header>
      <main className="mx-auto max-w-lg px-5 pb-16 pt-16 text-center">
        <p className="text-sm font-medium text-accent">Constructing</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight">Your business is taking shape</h1>
        <p className="mt-3 text-sm text-muted">
          {businessId
            ? progress?.detail ?? provisionStatusCopy(provisionStatus, progress)
            : "This usually takes a few seconds. Then you land in your command center."}
        </p>
        <ConstructingQueueSplash labels={steps} paused={Boolean(error)} />
        {businessId && progress && provisionStatus !== "ready" ? (
          <div className="mt-8 text-left" data-testid="constructing-background-setup">
            <ProvisionProgressStepper progress={progress} className="rounded-none border border-border bg-card/50 p-4" />
          </div>
        ) : null}
        {showFailedPanel ? (
          <div
            className="mt-6 rounded-none border border-danger/30 bg-danger/5 p-4 text-left"
            role="alert"
            aria-live="polite"
          >
            <p className="text-sm font-medium text-foreground">Almost there</p>
            <p className="mt-1 text-sm text-danger">{failedStep?.subtitle ?? progress?.detail}</p>
          </div>
        ) : null}
        {showRetry ? (
          <div className="mt-8 flex flex-col items-center gap-3">
            <Button disabled={retrying} onClick={() => void handleRetry()}>
              {retrying ? "Trying again…" : "Try again"}
            </Button>
            <Link href={`/command-center?new=${businessId}`} className="text-sm text-muted underline">
              Open command center anyway
            </Link>
          </div>
        ) : null}
        {error ? (
          <p className="mt-8 text-sm text-danger">
            {error}{" "}
            {paywallCode === "payment_required" ? (
              <Link
                href={`/checkout?plan=starter&next=${encodeURIComponent(`/constructing?template=${template}`)}`}
                className="underline"
              >
                Choose a plan
              </Link>
            ) : paywallCode === "plan_limit" ? (
              <Link href={`/checkout?plan=pro&next=${encodeURIComponent("/command-center")}`} className="underline">
                Upgrade to Pro
              </Link>
            ) : (
              <Link href="/opportunities" className="underline">
                Back to paths
              </Link>
            )}
          </p>
        ) : null}
      </main>
    </div>
  );
}

export default function ConstructingPage() {
  return (
    <Suspense fallback={<div className="min-h-full bg-background" />}>
      <ConstructingInner />
    </Suspense>
  );
}