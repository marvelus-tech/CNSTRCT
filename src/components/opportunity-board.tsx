"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Banknote, Clock, Shield } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ConsultationBanner } from "@/components/consultation-banner";
import { Wordmark } from "@/components/wordmark";
import { CUSTOMER_CTA_OPPORTUNITY_BUILD } from "@/lib/agent/customer-provisioning-copy";
import { draftToProfileBody, isTriageDraftComplete, loadTriageDraft } from "@/lib/triage-draft";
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

function MetaRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Banknote;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-2.5">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-[#8A877F]" strokeWidth={1.75} aria-hidden />
      <div className="min-w-0">
        <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#8A877F]">{label}</p>
        <p className="text-[12.5px] font-medium leading-snug text-[#1F1E1C]">{value}</p>
      </div>
    </div>
  );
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

  const { liveCount, soonCount } = useMemo(() => {
    const list = cards ?? [];
    return {
      liveCount: list.filter((c) => c.live).length,
      soonCount: list.filter((c) => !c.live).length,
    };
  }, [cards]);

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
    <div className="min-h-full bg-[#F8F7F4]">
      <header className="flex items-center justify-between border-b border-black/[0.06] bg-white/70 px-5 py-4 backdrop-blur-sm md:px-8">
        <Wordmark />
        {fromCommandCenter ? (
          <Link href="/command-center" className="text-sm text-[#7A7770] underline underline-offset-2">
            Cmd center
          </Link>
        ) : (
          <span className="w-px" aria-hidden />
        )}
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-4 md:px-8">
        <div className="border-b border-black/[0.06] pb-8">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[#141413] md:text-[32px]">
            Paths that fit your space and budget
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#52504A]">
            Live options are ranked from your triage answers. Government contracting and other drafts stay marked
            coming soon.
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

        {cards !== null && cards.length > 0 ? (
          <div className="mt-8 flex items-center justify-between gap-4 border-b border-black/[0.06] pb-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7A7770]">
              {liveCount} live<span className="mx-1.5 text-[#C4C0B8]">·</span>
              {soonCount} coming soon
            </p>
            <Link
              href="/triage"
              className="shrink-0 text-[13px] font-medium text-[#141413] underline decoration-black/20 underline-offset-[3px] transition-colors hover:decoration-black/40"
            >
              Edit answers
            </Link>
          </div>
        ) : null}

        <ul className="mt-5 flex flex-col gap-4">
          {(cards ?? []).map((card, index) => {
            const isLive = card.live;
            const photoSrc = `/images/niches/${card.id}.webp`;
            const description = card.summary || card.pitch;
            const accent = isLive ? "bg-[#2563EB]" : "bg-[#D4D0C8]";
            const availabilityLabel = isLive ? "Availability" : "Pace";
            const availabilityValue = isLive ? "Start when you are ready" : "On the roadmap";

            return (
              <li key={card.id}>
                <article
                  className={cn(
                    "relative flex flex-col overflow-hidden rounded-xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(20,20,19,0.04)] md:flex-row",
                    isLive
                      ? "group transition-all duration-200 ease-out hover:z-10 hover:-translate-y-1 hover:border-black/[0.10] hover:shadow-[0_22px_44px_-12px_rgba(20,20,19,0.16),0_4px_12px_-2px_rgba(20,20,19,0.06)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                      : "cursor-default",
                  )}
                >
                  <div className="relative w-full shrink-0 overflow-hidden md:w-[250px] lg:w-[270px]">
                    <img
                      src={photoSrc}
                      alt={nichePhotoAlt(card.title)}
                      width={640}
                      height={480}
                      className={cn(
                        "h-48 w-full object-cover object-center md:absolute md:inset-0 md:h-full",
                        isLive &&
                          "transition-transform duration-200 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                        !isLive && "saturate-[0.35] opacity-85",
                      )}
                      loading={index < 3 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <div className="hidden md:block md:min-h-[168px]" aria-hidden />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 px-6 py-5">
                    <div>
                      <div className="flex gap-3">
                        <span className={`mt-1 w-[3px] shrink-0 self-stretch rounded-full ${accent}`} aria-hidden />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <h2 className="text-[17px] font-semibold tracking-tight text-[#141413]">{card.title}</h2>
                            {card.bestFit ? (
                              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#2563EB]">
                                Best fit
                              </span>
                            ) : null}
                          </div>
                          {card.name ? (
                            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#7A7770]">
                              {card.name}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <p
                        className={cn(
                          "mt-3 text-[13.5px] leading-[1.55] text-[#52504A]",
                          isLive ? undefined : "line-clamp-3",
                        )}
                      >
                        {description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {isLive ? (
                        <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1F1E1C]">
                          <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
                          Live
                        </span>
                      ) : (
                        <span className="text-[12.5px] font-medium text-[#8A877F]">Coming soon</span>
                      )}
                      {isLive ? (
                        <Button
                          size="sm"
                          onClick={() => void openLive(card.id)}
                          disabled={opening}
                          className="h-9 rounded-lg px-4 text-[13px] font-medium normal-case tracking-normal shadow-[0_1px_2px_rgba(20,20,19,0.08)]"
                        >
                          {opening
                            ? "Starting up…"
                            : signedIn === false
                              ? "Sign in to start"
                              : CUSTOMER_CTA_OPPORTUNITY_BUILD}
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <aside className="flex shrink-0 flex-col justify-center gap-3.5 border-t border-black/[0.06] bg-[#FCFBF9] px-5 py-5 md:w-[235px] md:border-l md:border-t-0">
                    {card.capitalLabel ? (
                      <MetaRow icon={Banknote} label="Capital" value={card.capitalLabel} />
                    ) : null}
                    {card.riskLabel ? <MetaRow icon={Shield} label="Risk" value={card.riskLabel} /> : null}
                    <MetaRow icon={Clock} label={availabilityLabel} value={availabilityValue} />
                  </aside>
                </article>
              </li>
            );
          })}
        </ul>

        {excluded.length > 0 ? (
          <details className="mt-12 rounded-xl border border-black/[0.06] bg-white p-5">
            <summary className="cursor-pointer text-sm font-medium text-[#141413]">
              Didn&apos;t fit your answers ({excluded.length})
            </summary>
            <ul className="mt-4 grid gap-3 text-sm text-[#52504A]">
              {excluded.map((path) => (
                <li key={path.id}>
                  <span className="font-medium text-[#141413]">{path.title}</span>
                  <span className="text-[#7A7770]">. {path.reason}</span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        {cards === null ? <p className="mt-8 text-[#7A7770]">Loading your paths.</p> : null}
      </main>
    </div>
  );
}