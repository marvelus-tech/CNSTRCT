"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CUSTOMER_CTA_OPPORTUNITY_BUILD } from "@/lib/agent/customer-provisioning-copy";
import { Wordmark } from "@/components/wordmark";
import { draftToProfileBody, isTriageDraftComplete, loadTriageDraft } from "@/lib/triage-draft";
import Link from "next/link";
import { ConsultationBanner } from "@/components/consultation-banner";
import { useAuthStatus } from "@/lib/use-auth-status";
import { cn } from "@/lib/utils";

interface Card {
  id: string;
  live: boolean;
  title: string;
  pitch: string;
  name?: string;
  summary?: string;
  riskLabel?: string;
  capitalLabel?: string;
  bestFit?: boolean;
}

interface ExcludedPath {
  id: string;
  title: string;
  reason: string;
}

function nichePhotoAlt(title: string): string {
  return `Editorial photo for ${title}`;
}

export function OpportunityBoard({ initialSignedIn }: { initialSignedIn?: boolean } = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromCommandCenter =
    searchParams.get("from") === "command-center" ||
    (typeof document !== "undefined" && document.referrer.includes("/command-center"));
  const [cards, setCards] = useState<Card[] | null>(null);
  const [excluded, setExcluded] = useState<ExcludedPath[]>([]);
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  const [consultationMode, setConsultationMode] = useState<"none" | "banner" | "redirect">("none");
  const signedIn = useAuthStatus(initialSignedIn);
  const fitBlocked = searchParams.get("fit") === "blocked";

  useEffect(() => {
    void (async () => {
      const sessionRes = await fetch("/api/session");

      const draft = loadTriageDraft();
      if (draft && isTriageDraftComplete(draft)) {
        const response = await fetch("/api/opportunities/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draftToProfileBody(draft)),
        });
        const json = (await response.json()) as {
          cards?: Card[];
          excluded?: ExcludedPath[];
          consultationMode?: "none" | "banner" | "redirect";
          error?: string;
        };
        if (!response.ok) {
          setError(json.error || "Could not load paths.");
          setCards([]);
          setExcluded([]);
          setConsultationMode("none");
          return;
        }
        setCards(json.cards ?? []);
        setExcluded(json.excluded ?? []);
        setConsultationMode(json.consultationMode ?? "none");
        return;
      }

      if (sessionRes.ok) {
        const response = await fetch("/api/opportunities");
        if (response.ok) {
          const json = (await response.json()) as { cards?: Card[]; excluded?: ExcludedPath[]; error?: string };
          setCards(json.cards ?? []);
          setExcluded(json.excluded ?? []);
          return;
        }
      }

      setError("Answer the triage first.");
      setCards([]);
    })();
  }, []);

  async function openLive(templateId: string) {
    setOpening(true);
    setError("");
    const session = await fetch("/api/session");
    const target = `/constructing?template=${encodeURIComponent(templateId)}`;
    if (session.status === 401) {
      router.push(`/login?next=${encodeURIComponent(target)}`);
      setOpening(false);
      return;
    }
    const billingRes = await fetch("/api/billing/status");
    const billing = (await billingRes.json()) as {
      configured?: boolean;
      entitled?: boolean;
      devBypassActive?: boolean;
      paymentsMessage?: string | null;
    };
    if (billing.devBypassActive) {
      router.push(target);
      setOpening(false);
      return;
    }
    if (!billing.configured) {
      setError(billing.paymentsMessage || "Payments are not configured yet.");
      setOpening(false);
      return;
    }
    if (!billing.entitled) {
      router.push(`/checkout?plan=starter&next=${encodeURIComponent(target)}`);
      setOpening(false);
      return;
    }
    router.push(target);
  }

  return (
    <div className="min-h-full bg-background">
      <header className="flex items-center justify-between border-b border-[var(--surface-border)] bg-card/90 px-5 py-4 backdrop-blur-sm md:px-10">
        <Wordmark />
        <div className="flex items-center gap-4 text-sm text-muted">
          {fromCommandCenter ? (
            <Link href="/command-center" className="underline">
              Cmd center
            </Link>
          ) : null}
          <Link href="/triage" className="underline">
            Edit answers
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-8">
        <div>
          <p className="eyebrow">Matched paths</p>
          <h1 className="mt-2 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] md:text-5xl">
            Paths that fit your space and budget
          </h1>
          <p className="mt-3 max-w-xl text-muted">
            Live options are ranked from your triage answers. Government contracting and other drafts stay marked coming soon.
          </p>
        </div>
        {fitBlocked ? (
          <p className="mt-6 text-sm text-danger" role="status">
            That path did not fit your triage answers. Pick one of the live options below, or{" "}
            <Link href="/consultation?source=fit-blocked" className="underline">
              request a consultation
            </Link>
            .
          </p>
        ) : null}
        {consultationMode === "banner" ? <ConsultationBanner /> : null}
        {error ? (
          <p className="mt-6 text-sm text-danger">
            {error}{" "}
            {error.includes("triage") ? (
              <Link href="/triage" className="underline">
                Start the questions
              </Link>
            ) : null}
          </p>
        ) : null}

        <div className="mt-10 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(cards ?? []).map((card, index) => {
            const isLive = card.live;
            const photoSrc = `/images/niches/${card.id}.webp`;
            return (
              <article
                key={card.id}
                className="surface-elevated surface-elevated--interactive group relative flex min-h-[540px] flex-col overflow-hidden rounded-2xl bg-[#faf9f6] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <img
                  src={photoSrc}
                  alt={nichePhotoAlt(card.title)}
                  width={640}
                  height={800}
                  className={cn(
                    "absolute inset-0 z-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                    !isLive && "opportunity-niche-photo--soon",
                  )}
                  loading={index < 3 ? "eager" : "lazy"}
                  decoding="async"
                />
                {!isLive ? <div className="opportunity-niche-photo-mist" aria-hidden /> : null}
                <div
                  className="pointer-events-none absolute inset-0 z-[2]"
                  aria-hidden
                  style={{
                    background:
                      "linear-gradient(to bottom, transparent 26%, rgba(250, 249, 246, 0.52) 42%, rgba(250, 249, 246, 0.96) 44%, rgba(250, 249, 246, 1) 100%)",
                  }}
                />
                <div className="relative z-10 flex flex-wrap items-start justify-end gap-2 p-4 pb-0">
                  {card.bestFit ? (
                    <span className="rounded-full border border-foreground/10 bg-[#faf9f6]/88 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent backdrop-blur-md">
                      Best fit
                    </span>
                  ) : null}
                  <span
                    className={`rounded-full border border-foreground/10 bg-[#faf9f6]/88 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md ${
                      isLive ? "text-accent" : "text-muted"
                    }`}
                  >
                    {isLive ? "Live" : "Soon"}
                  </span>
                </div>
                <div className="relative z-10 flex flex-1 flex-col p-5 pb-6 pt-[188px] md:px-6">
                  <h2 className="text-lg font-semibold leading-snug tracking-tight text-foreground">{card.title}</h2>
                  {card.name ? (
                    <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-foreground/80">{card.name}</p>
                  ) : null}
                  <p className="mt-3 text-sm leading-6 text-foreground/80">{card.summary || card.pitch}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {card.capitalLabel ? (
                      <span className="rounded-full border border-foreground/15 bg-[#faf9f6]/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-foreground/85 backdrop-blur-sm">
                        Capital: {card.capitalLabel}
                      </span>
                    ) : null}
                    {card.riskLabel ? (
                      <span className="rounded-full border border-foreground/15 bg-[#faf9f6]/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-foreground/85 backdrop-blur-sm">
                        Risk: {card.riskLabel}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-auto pt-5">
                    {isLive ? (
                      <div className="flex flex-col gap-1.5">
                        {signedIn === false ? (
                          <p className="text-xs text-foreground/75">
                            Sign in to start this path. We will bring you back here after.
                          </p>
                        ) : null}
                        <Button onClick={() => void openLive(card.id)} disabled={opening}>
                          {opening ? "Starting up…" : signedIn === false ? "Sign in to start" : CUSTOMER_CTA_OPPORTUNITY_BUILD}
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs font-medium uppercase tracking-[0.14em] text-foreground/75">Coming soon</p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {excluded.length > 0 ? (
          <details className="mt-12 border border-border p-5">
            <summary className="cursor-pointer text-sm font-medium text-foreground">
              Didn&apos;t fit your answers ({excluded.length})
            </summary>
            <ul className="mt-4 grid gap-3 text-sm text-muted">
              {excluded.map((path) => (
                <li key={path.id}>
                  <span className="font-medium text-foreground">{path.title}</span>
                  <span className="text-muted">. {path.reason}</span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        {cards === null ? <p className="mt-8 text-muted">Loading your paths.</p> : null}
      </main>
    </div>
  );
}