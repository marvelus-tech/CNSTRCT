"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ConstructingQueueSplash } from "@/components/constructing-queue-splash";
import { Button } from "@/components/ui/button";
import {
  CUSTOMER_CONSTRUCT_ERROR,
  CUSTOMER_PRE_BUSINESS_QUEUE_LABEL,
  CUSTOMER_PROVISION_HEADLINE_READY,
  CUSTOMER_PROVISION_HEADLINE_SETTING_UP,
} from "@/lib/agent/customer-provisioning-copy";
import type { ProvisionProgress, ProvisionProgressStep } from "@/lib/agent/provision-progress";
import { Wordmark } from "@/components/wordmark";
import { syncTriageFromClient } from "@/lib/triage-sync";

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

function activeProvisionStepIndex(steps: ProvisionProgressStep[]): number {
  const active = steps.findIndex((step) => step.state === "active");
  if (active >= 0) return active;
  const waiting = steps.findIndex((step) => step.state === "waiting");
  if (waiting >= 0) return waiting;
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const step = steps[i];
    if (step?.state === "done" || step?.state === "skipped") return i;
  }
  return 0;
}

function provisionStatusCopy(status: string | undefined, progress?: ProvisionProgress) {
  if (progress?.headline) return progress.headline;
  switch (status) {
    case "ready":
      return `${CUSTOMER_PROVISION_HEADLINE_READY}.`;
    case "failed":
      return "Almost there";
    case "partial":
      return "Some steps need attention.";
    case "provisioning":
      return `${CUSTOMER_PROVISION_HEADLINE_SETTING_UP}.`;
    default:
      return `${CUSTOMER_PROVISION_HEADLINE_SETTING_UP}.`;
  }
}

function ConstructingInner() {
  const router = useRouter();
  const params = useSearchParams();
  const template = params.get("template") || "home-services";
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

      const oppRes = await fetch("/api/opportunities");
      if (oppRes.ok) {
        const opp = (await oppRes.json()) as { cards?: { id: string; live?: boolean }[] };
        const eligible = (opp.cards ?? []).filter((card) => card.live).map((card) => card.id);
        if (!eligible.includes(template)) {
          router.replace("/opportunities?fit=blocked");
          return;
        }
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
        body: JSON.stringify({
          templateId: template,
          scheduleTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
      const json = (await response.json()) as { businessId?: string; error?: string; code?: string };
      const elapsed = Date.now() - started;
      const wait = Math.max(0, MIN_MS - elapsed);
      await new Promise((resolve) => setTimeout(resolve, wait));
      if (cancelled) return;
      if (!response.ok || !json.businessId) {
        setError(json.error || CUSTOMER_CONSTRUCT_ERROR);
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

  const queueLabels = useMemo(() => {
    if (businessId && progress?.steps?.length) {
      return progress.steps.map((step) => step.label);
    }
    return [CUSTOMER_PRE_BUSINESS_QUEUE_LABEL];
  }, [businessId, progress?.steps]);

  const queueActiveIndex = useMemo(() => {
    if (!businessId || !progress?.steps?.length) return undefined;
    return activeProvisionStepIndex(progress.steps);
  }, [businessId, progress?.steps]);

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
            ? provisionStatusCopy(provisionStatus, progress)
            : "This usually takes a few seconds. Then you land in your Cmd center."}
        </p>
        <ConstructingQueueSplash
          labels={queueLabels}
          paused={Boolean(error)}
          activeIndex={queueActiveIndex}
          orgoSubstep={businessId ? progress?.orgoSubstep : undefined}
        />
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
              Open Cmd center anyway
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
            ) : paywallCode === "beta_private" ? (
              <Link href="/waitlist?source=constructing" className="underline">
                Join waitlist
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

export function ConstructingView() {
  return (
    <Suspense fallback={<div className="min-h-full bg-background" />}>
      <ConstructingInner />
    </Suspense>
  );
}