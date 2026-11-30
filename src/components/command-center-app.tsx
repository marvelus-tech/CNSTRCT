"use client";

import Link from "next/link";
import { ClipboardList, MoreVertical } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { AppShell, type ShellSection } from "@/components/app-shell";
import { SessionUserAccountRow } from "@/components/session-user-chip";
import { Button } from "@/components/ui/button";
import {
  provisionStatusTooltip,
  provisioningJobTooltip,
} from "@/lib/agent/provision-labels";
import type { Profile } from "@/lib/types";
import { ventureProfileRows } from "@/lib/venture-profile-rows";

interface VentureSummary {
  city: string;
  interestsSnippet: string;
}

interface ProvisionJobChip {
  provider: string;
  status: string;
  label: string;
}

interface BusinessRow {
  id: string;
  name: string;
  city: string;
  templateTitle: string;
  sitePath: string;
  createdAt: number;
  provisionStatus?: string;
  provisionLabel?: string;
  provisionJobs?: ProvisionJobChip[];
  ventureSummary?: VentureSummary | null;
  ventureProfile?: Profile | null;
  teamLabel?: string;
  connectionLabel?: string;
  computerLabel?: string;
}

function ProvisionChips({ business }: { business: BusinessRow }) {
  const jobs = business.provisionJobs ?? [];
  if (!business.provisionLabel && jobs.length === 0) return null;
  const status = business.provisionStatus as Parameters<typeof provisionStatusTooltip>[0] | undefined;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {business.provisionLabel ? (
        <span
          title={status ? provisionStatusTooltip(status) : business.provisionLabel}
          className="inline-flex min-h-9 items-center rounded-none border border-border bg-background px-2.5 py-1 text-xs font-medium"
        >
          {business.provisionLabel}
        </span>
      ) : null}
      {jobs.map((job) => (
        <span
          key={job.provider}
          title={provisioningJobTooltip(
            job.provider as "orgo" | "treg" | "composio",
            job.status as "pending" | "running" | "succeeded" | "failed" | "skipped",
          )}
          className="inline-flex min-h-9 max-w-full items-center rounded-none border border-border/80 px-2.5 py-1 text-[11px] text-muted"
        >
          {job.label}
        </span>
      ))}
    </div>
  );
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

function StartNewBusinessButton({ size = "default" }: { size?: "default" | "lg" }) {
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

function VentureAnswersPopover({ profile }: { profile: Profile | null | undefined }) {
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
        variant="outline"
        size="sm"
        className="h-9 w-9 shrink-0 p-0"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={panelId}
        title={disabled ? "No triage answers saved for this business yet" : "View triage answers for this business"}
        onClick={() => setOpen((value) => !value)}
      >
        <ClipboardList className="size-4" aria-hidden />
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
        <p className="mt-3 text-sm leading-6 text-muted">
          This permanently removes the business record, founding agents, Composio app connections, Treg budget linkage, and
          the Orgo sandbox computer. This cannot be undone.
        </p>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant="outline" disabled={busy} className="border-danger text-danger hover:bg-danger/10" onClick={onConfirm}>
            {busy ? "Destroying…" : "Destroy business"}
          </Button>
        </div>
      </dialog>
    </div>
  );
}

function BusinessCardMenu({
  businessId,
  businessName,
  onDestroyed,
}: {
  businessId: string;
  businessName: string;
  onDestroyed: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useDismissOnOutsideClick(menuOpen, () => setMenuOpen(false), containerRef);

  async function destroy() {
    setBusy(true);
    setError("");
    const response = await fetch(`/api/businesses/${businessId}`, { method: "DELETE" });
    const json = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(json.error || "Could not destroy this business.");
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
          variant="outline"
          size="sm"
          className="h-9 w-9 shrink-0 p-0"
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
}: {
  highlightId: string | null;
  businesses: BusinessRow[] | null;
  loading: boolean;
  error: string;
  highlightRef: React.RefObject<HTMLLIElement | null>;
  onBusinessDestroyed: (id: string) => void;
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
            className={`flex flex-col rounded-none border p-4 transition-colors hover:border-foreground/25 md:p-5 ${
              highlight ? "border-accent bg-card ring-1 ring-accent/30" : "border-border bg-card/90"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">{business.templateTitle}</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">{business.name}</h2>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <VentureAnswersPopover profile={business.ventureProfile} />
                <BusinessCardMenu businessId={business.id} businessName={business.name} onDestroyed={onBusinessDestroyed} />
              </div>
            </div>
            <p className="mt-1 text-sm text-muted">{business.city}</p>
            {business.ventureSummary?.interestsSnippet ? (
              <p className="mt-2 line-clamp-2 text-xs text-muted">{business.ventureSummary.interestsSnippet}</p>
            ) : null}
            <ProvisionChips business={business} />
            {business.teamLabel ? <p className="mt-3 text-sm">{business.teamLabel}</p> : null}
            {business.connectionLabel || business.computerLabel ? (
              <p className="mt-1 text-xs text-muted">
                {[business.connectionLabel, business.computerLabel].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Link href={`/workspace/${business.id}`} className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto">Open workspace</Button>
              </Link>
              <Button variant="outline" size="sm" className="w-full sm:w-auto" asChild>
                <Link href={business.sitePath}>Public site</Link>
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ProfilePanel({ loading }: { loading: boolean }) {
  const [authDetail, setAuthDetail] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/auth/status");
      const json = (await response.json()) as { authMode?: string; user?: { email: string } | null };
      if (json.authMode === "supabase" && json.user?.email) {
        setAuthDetail(json.user.email);
      } else if (json.authMode === "supabase") {
        setAuthDetail("Signed in with magic link");
      } else {
        setAuthDetail("Demo session (local cookie)");
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="max-w-xl animate-pulse space-y-3">
        <div className="h-4 w-40 bg-border" />
        <div className="h-20 w-full bg-border" />
      </div>
    );
  }

  return (
    <>
      <SessionUserAccountRow />
      <div className="max-w-xl">
        <h2 className="text-2xl font-semibold tracking-tight">Profile</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Your account identity lives here. Triage answers are stored on each business card, not on this profile.
        </p>
        <dl className="mt-6 border border-border bg-card px-4 py-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Signed in as</dt>
          <dd className="mt-1 text-sm text-foreground">{authDetail ?? "Loading…"}</dd>
        </dl>
      </div>
    </>
  );
}

function SettingsPanel() {
  const [authLabel, setAuthLabel] = useState("Loading…");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/auth/status");
      const json = (await response.json()) as { authMode?: string; user?: { email: string } | null };
      if (json.authMode === "supabase") {
        setAuthLabel(json.user?.email ? `Supabase magic link (${json.user.email})` : "Supabase magic link");
      } else {
        setAuthLabel("Demo session cookie");
      }
    })();
  }, []);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/sign-out", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <SummaryPanel
      title="Settings"
      rows={[
        ["Auth", authLabel],
      ]}
      footer={
        <div className="flex flex-col gap-4">
          <Button variant="outline" disabled={signingOut} onClick={() => void signOut()}>
            {signingOut ? "Signing out…" : "Sign out"}
          </Button>
          <div className="flex flex-col gap-2">
            <Link href="/product-flow" className="text-sm text-muted underline">
              How BizOS works
            </Link>
            <Link href="/" className="text-sm text-muted underline">
              Back to marketing home
            </Link>
          </div>
        </div>
      }
    />
  );
}

function SummaryPanel({
  title,
  rows,
  footer,
}: {
  title: string;
  rows: [string, string][];
  footer?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-xl">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <dl className="mt-6 divide-y divide-border border border-border bg-card">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 px-4 py-3 sm:grid-cols-[140px_1fr]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
            <dd className="text-sm text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
      {footer ? <div className="mt-6">{footer}</div> : null}
    </div>
  );
}

function CommandCenterInner() {
  const params = useSearchParams();
  const highlightId = params.get("new");
  const highlightRef = useRef<HTMLLIElement | null>(null);
  const [section, setSection] = useState<ShellSection>("businesses");
  const [businesses, setBusinesses] = useState<BusinessRow[] | null>(null);
  const [bizLoading, setBizLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/businesses");
      if (response.status === 401) {
        setError("Sign in to open your command center.");
        setBusinesses([]);
        setBizLoading(false);
        return;
      }
      const json = (await response.json()) as { businesses?: BusinessRow[]; error?: string };
      if (!response.ok) {
        setError(json.error || "Could not load businesses.");
        setBusinesses([]);
      } else {
        setBusinesses(json.businesses ?? []);
      }
      setBizLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (highlightId && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [highlightId, businesses]);

  const titles: Record<ShellSection, string> = {
    businesses: "Command center",
    profile: "Profile",
    settings: "Settings",
  };

  return (
    <AppShell active={section} onNavigate={setSection} title={titles[section]}>
      <div className="pb-[calc(5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
        {section === "businesses" ? (
          <>
            <div className="mb-6 flex w-full flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <p className="max-w-xl text-muted">Every business you construct lives here. Open one to chat with its agents.</p>
              <div className="w-full shrink-0 sm:w-auto">
                <StartNewBusinessButton />
              </div>
            </div>
            <BusinessesPanel
              highlightId={highlightId}
              businesses={businesses}
              loading={bizLoading}
              error={error}
              highlightRef={highlightRef}
              onBusinessDestroyed={(id) => setBusinesses((prev) => (prev ? prev.filter((row) => row.id !== id) : prev))}
            />
          </>
        ) : null}
        {section === "profile" ? <ProfilePanel loading={bizLoading} /> : null}
        {section === "settings" ? <SettingsPanel /> : null}
      </div>
      {section === "businesses" ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] backdrop-blur md:hidden">
          <StartNewBusinessButton size="lg" />
        </div>
      ) : null}
    </AppShell>
  );
}

export function CommandCenterApp() {
  return (
    <Suspense fallback={<div className="min-h-full bg-background" />}>
      <CommandCenterInner />
    </Suspense>
  );
}