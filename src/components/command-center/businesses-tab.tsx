"use client";

import Link from "next/link";
import { ArrowUpRight, Globe, MessageSquareText, MoreVertical } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { CommandCenterLaunchChecklist } from "@/components/command-center/command-center-launch-checklist";
import { ProvisionStatusBadges } from "@/components/command-center/provision-status-badges";
import { customerDestroyBusinessBody, customerSafeOwnerError } from "@/lib/agent/customer-provisioning-copy";
import type { ProvisionProgress } from "@/lib/agent/provision-progress";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/types";
import { ventureProfileRows } from "@/lib/venture-profile-rows";

export interface VentureSummary {
  city: string;
  interestsSnippet: string;
}

export interface ProvisionJobChip {
  provider: string;
  status: string;
  label: string;
}

export interface BusinessRow {
  id: string;
  name: string;
  city: string;
  templateTitle: string;
  sitePath: string;
  createdAt: number;
  provisionStatus?: string;
  provisionLabel?: string;
  provisionJobs?: ProvisionJobChip[];
  progress?: ProvisionProgress;
  ventureSummary?: VentureSummary | null;
  ventureProfile?: Profile | null;
  teamLabel?: string;
  connectionLabel?: string;
  computerLabel?: string;
}

const START_NEW_HREF = "/triage?intent=new";

function BusinessSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[0, 1, 2].map((key) => (
        <div key={key} className="animate-pulse border border-border bg-card/40 p-5">
          <div className="h-3 w-24 bg-border" />
          <div className="mt-4 h-7 w-3/4 bg-border" />
          <div className="mt-2 h-4 w-1/3 bg-border" />
          <div className="mt-6 h-9 w-32 bg-border" />
        </div>
      ))}
    </div>
  );
}

export function StartNewBusinessButton({ size = "default" }: { size?: "default" | "lg" }) {
  return (
    <Button size={size} className="w-full sm:w-auto" asChild>
      <Link href={START_NEW_HREF}>Start new business</Link>
    </Button>
  );
}

function useDismissOnOutsideClick(open: boolean, onClose: () => void, containerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    function handlePointer(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) onClose();
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose, containerRef]);
}

function VentureAnswersPopover({
  profile,
  businessName,
}: {
  profile: Profile | null | undefined;
  businessName: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  useDismissOnOutsideClick(open, () => setOpen(false), containerRef);

  const rows = profile ? ventureProfileRows(profile) : null;
  const disabled = !rows;

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="size-9 shrink-0 p-0"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={
          disabled ? "No triage answers saved for this business yet" : `Triage answers for ${businessName}`
        }
        title={disabled ? "No triage answers saved for this business yet" : "Triage answers"}
        onClick={() => setOpen((value) => !value)}
      >
        <MessageSquareText className="size-4" aria-hidden />
        <span className="sr-only">Triage answers</span>
      </Button>
      {open && rows ? (
        <div
          id={panelId}
          role="region"
          aria-label="Triage answers for this business"
          className="absolute right-0 z-30 mt-1 w-[min(100vw-2rem,20rem)] border border-border bg-background p-3 shadow-md"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Triage answers</p>
          <dl className="mt-2 max-h-64 space-y-2 overflow-y-auto text-sm">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[11px] font-medium uppercase text-muted">{label}</dt>
                <dd className="mt-0.5 text-foreground">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  );
}

function DestroyBusinessDialog({
  open,
  businessName,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  businessName: string;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4" role="presentation">
      <dialog
        open
        aria-labelledby="destroy-business-title"
        className="w-full max-w-md border border-border bg-background p-6 shadow-lg"
      >
        <h2 id="destroy-business-title" className="text-lg font-semibold tracking-tight">
          Destroy {businessName}?
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted">{customerDestroyBusinessBody()}</p>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            className="border-danger text-danger hover:bg-danger/10"
            onClick={onConfirm}
          >
            {busy ? "Destroying…" : "Destroy business"}
          </Button>
        </div>
      </dialog>
    </div>
  );
}

function BusinessTryAgain({
  businessId,
  provisionStatus,
  progress,
  onRetried,
}: {
  businessId: string;
  provisionStatus?: string;
  progress?: ProvisionProgress;
  onRetried?: () => void;
}) {
  const show =
    provisionStatus === "failed" || provisionStatus === "partial" || provisionStatus === "provisioning";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!show) return null;

  const failedStep = progress?.steps.find((step) => step.state === "failed");

  async function tryAgain() {
    if (busy) return;
    setBusy(true);
    setError("");
    const started = Date.now();
    const response = await fetch(`/api/businesses/${businessId}/provision`, { method: "POST" });
    const json = (await response.json().catch(() => ({}))) as { error?: string };
    const elapsed = Date.now() - started;
    const wait = Math.max(0, 3000 - elapsed);
    await new Promise((resolve) => window.setTimeout(resolve, wait));
    setBusy(false);
    if (!response.ok) {
      setError(json.error || "Could not retry setup.");
      return;
    }
    onRetried?.();
  }

  return (
    <div className="mt-3 flex flex-col items-start gap-2">
      {failedStep?.subtitle ? (
        <p className="text-xs leading-5 text-danger" role="status">
          {failedStep.subtitle}
        </p>
      ) : null}
      {error ? <p className="text-xs text-danger">{error}</p> : null}
      <Button type="button" size="sm" disabled={busy} onClick={() => void tryAgain()}>
        {busy ? "Trying again…" : "Try again"}
      </Button>
    </div>
  );
}

function BusinessCardMenu({
  businessId,
  businessName,
  provisionStatus,
  onDestroyed,
  onProvisioningRetried,
}: {
  businessId: string;
  businessName: string;
  provisionStatus?: string;
  onDestroyed: (id: string) => void;
  onProvisioningRetried?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retryBusy, setRetryBusy] = useState(false);
  const [error, setError] = useState("");
  const showRetry =
    provisionStatus === "failed" || provisionStatus === "partial" || provisionStatus === "provisioning";
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useDismissOnOutsideClick(menuOpen, () => setMenuOpen(false), containerRef);

  async function retryProvision() {
    setRetryBusy(true);
    setError("");
    const response = await fetch(`/api/businesses/${businessId}/provision`, { method: "POST" });
    const json = (await response.json().catch(() => ({}))) as { error?: string };
    setRetryBusy(false);
    if (!response.ok) {
      setError(json.error || "Could not retry provisioning.");
      return;
    }
    setMenuOpen(false);
    onProvisioningRetried?.();
  }

  async function destroy() {
    setBusy(true);
    setError("");
    const response = await fetch(`/api/businesses/${businessId}`, { method: "DELETE" });
    const json = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(
        customerSafeOwnerError(
          json.error || "",
          "We couldn't remove this business right now. It was kept so you can try again.",
        ),
      );
      return;
    }
    setConfirmOpen(false);
    setMenuOpen(false);
    onDestroyed(businessId);
  }

  return (
    <>
      <div ref={containerRef} className="relative">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="size-9 shrink-0 p-0"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-controls={menuId}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <MoreVertical className="size-4" aria-hidden />
          <span className="sr-only">Business options</span>
        </Button>
        {menuOpen ? (
          <ul id={menuId} role="menu" className="absolute right-0 z-20 mt-1 min-w-[11rem] border border-border bg-background py-1 shadow-md">
            {showRetry ? (
              <li role="none">
                <button
                  type="button"
                  role="menuitem"
                  disabled={retryBusy}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted/40 disabled:opacity-50"
                  onClick={() => void retryProvision()}
                >
                  {retryBusy ? "Trying again…" : "Try again"}
                </button>
              </li>
            ) : null}
            <li role="none">
              <button
                type="button"
                role="menuitem"
                className="w-full px-3 py-2 text-left text-sm text-danger hover:bg-danger/10"
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmOpen(true);
                  setError("");
                }}
              >
                Destroy business
              </button>
            </li>
          </ul>
        ) : null}
      </div>
      <DestroyBusinessDialog
        open={confirmOpen}
        businessName={businessName}
        busy={busy}
        error={error}
        onCancel={() => {
          if (!busy) setConfirmOpen(false);
        }}
        onConfirm={() => void destroy()}
      />
    </>
  );
}

function BusinessesPanel({
  highlightId,
  businesses,
  loading,
  error,
  highlightRef,
  onBusinessDestroyed,
  onBusinessesRefresh,
}: {
  highlightId: string | null;
  businesses: BusinessRow[] | null;
  loading: boolean;
  error: string;
  highlightRef: React.RefObject<HTMLLIElement | null>;
  onBusinessDestroyed: (id: string) => void;
  onBusinessesRefresh?: () => void;
}) {
  if (loading) return <BusinessSkeleton />;

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-none border border-border bg-card p-8 text-center">
        <p className="text-sm text-danger">{error}</p>
        <Link href="/login?next=/command-center" className="mt-4 inline-block">
          <Button variant="outline">Log in</Button>
        </Link>
      </div>
    );
  }

  if (businesses?.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center rounded-none border border-border bg-card px-4 py-10 text-center sm:px-8 sm:py-12">
        <p className="hud-readout text-[11px] uppercase tracking-[0.2em] text-muted">No businesses yet</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight">Your command center is ready</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Start a new business when you want a fresh question set, matched paths, and a live workspace.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {(businesses ?? []).map((business) => {
        const highlight = business.id === highlightId;
        return (
          <li
            key={business.id}
            ref={highlight ? highlightRef : undefined}
            className={`flex flex-col rounded-none border p-4 transition-colors hover:border-foreground/25 motion-reduce:transition-none md:p-5 ${
              highlight ? "border-accent bg-card ring-1 ring-accent/30" : "border-border bg-card/90"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">{business.templateTitle}</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">{business.name}</h2>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <VentureAnswersPopover profile={business.ventureProfile} businessName={business.name} />
                <BusinessCardMenu
                  businessId={business.id}
                  businessName={business.name}
                  provisionStatus={business.provisionStatus}
                  onDestroyed={onBusinessDestroyed}
                  onProvisioningRetried={onBusinessesRefresh}
                />
              </div>
            </div>
            <p className="mt-1 text-sm text-muted">{business.city}</p>
            {business.ventureSummary?.interestsSnippet ? (
              <p className="mt-2 line-clamp-2 text-xs text-muted">{business.ventureSummary.interestsSnippet}</p>
            ) : null}
            <ProvisionStatusBadges business={business} />
            <BusinessTryAgain
              businessId={business.id}
              provisionStatus={business.provisionStatus}
              progress={business.progress}
              onRetried={onBusinessesRefresh}
            />
            {business.teamLabel ? <p className="mt-3 text-sm">{business.teamLabel}</p> : null}
            {business.provisionStatus === "ready" &&
            (business.connectionLabel || business.computerLabel) ? (
              <p className="mt-1 text-xs text-muted">
                {[business.connectionLabel, business.computerLabel].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            <div className="mt-6 flex flex-row items-stretch gap-2">
              <Link href={`/workspace/${business.id}`} className="min-w-0 flex-1 sm:min-w-[60%]">
                <Button className="w-full">
                  {business.provisionStatus && business.provisionStatus !== "ready"
                    ? "Open workspace (setup in progress)"
                    : "Open workspace"}
                </Button>
              </Link>
              <Button variant="ghost" size="sm" className="shrink-0 normal-case tracking-normal" asChild>
                <Link
                  href={business.sitePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5"
                >
                  <Globe className="size-3.5 shrink-0" aria-hidden />
                  Site
                  <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
                  <span className="sr-only"> (opens in new tab)</span>
                </Link>
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function BusinessesTab({
  highlightId,
  businesses,
  loading,
  error,
  highlightRef,
  onBusinessDestroyed,
  onBusinessesRefresh,
  showPlatformChecklist = false,
}: {
  highlightId: string | null;
  businesses: BusinessRow[] | null;
  loading: boolean;
  error: string;
  highlightRef: React.RefObject<HTMLLIElement | null>;
  onBusinessDestroyed: (id: string) => void;
  onBusinessesRefresh?: () => void;
  showPlatformChecklist?: boolean;
}) {
  return (
    <>
      {showPlatformChecklist ? <CommandCenterLaunchChecklist /> : null}
      <div className="mb-6 flex w-full flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-xl text-sm text-muted">
          Every business you construct lives here. Open one to chat with its agents.
        </p>
        <div className="w-full shrink-0 sm:w-auto">
          <StartNewBusinessButton />
        </div>
      </div>
      <BusinessesPanel
        highlightId={highlightId}
        businesses={businesses}
        loading={loading}
        error={error}
        highlightRef={highlightRef}
        onBusinessDestroyed={onBusinessDestroyed}
        onBusinessesRefresh={onBusinessesRefresh}
      />
    </>
  );
}
