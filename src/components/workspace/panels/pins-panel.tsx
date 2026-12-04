"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DeskPayload } from "@/lib/desk";
import type { FlipPackSettings } from "@/lib/flip-pack";
import { pinsLatestMtime, pinsVisitedStorageKey } from "@/lib/workspace-pin-visit";

const PIN_TAB_HINT: Record<string, string> = {
  "content-clipping": "Ken keeps your queue and briefs here; you approve every publish in chat.",
  "marketplace-local-flip": "Cole keeps search and math pins here; you take photos and approve buys.",
  "marketplace-ship-flip": "Miles models freight on the worksheet; Ivy drafts listings for approval.",
  "liquidation-reseller": "Pax tracks lots; Lena drafts channel copy before you go live.",
  "amazon-influencer": "Trev watches products; Sage drafts scripts with disclosure lines.",
  "home-services": "Mara drafts tradie notes; Jules prepares homeowner intros.",
};

function markPinsVisited(businessId: string, pins: DeskPayload["pins"]) {
  const latest = pinsLatestMtime(pins);
  if (latest == null) return;
  window.localStorage.setItem(pinsVisitedStorageKey(businessId), String(latest));
}

type PinsPanelProps = {
  desk: DeskPayload;
  businessId: string;
  busy: boolean;
  onReload: () => void;
  onError: (message: string) => void;
  onBusy: (busy: boolean) => void;
};

export function PinsPanel({ desk, businessId, busy, onReload, onError, onBusy }: PinsPanelProps) {
  const isFlip = desk.business?.templateId === "marketplace-local-flip";
  const flipPack = desk.flipPack;

  useEffect(() => {
    markPinsVisited(businessId, desk.pins);
  }, [businessId, desk.pins]);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-base font-medium">Pins your crew maintains</h2>
        <p className="mt-1 text-sm text-muted">
          Read-only notes from your specialists. They update these on their computer; you approve sends and spends in
          chat.
        </p>
        {desk.business?.templateId && PIN_TAB_HINT[desk.business.templateId] ? (
          <p className="mt-2 text-sm text-muted">{PIN_TAB_HINT[desk.business.templateId]}</p>
        ) : null}
      </header>

      {isFlip && flipPack ? (
        <FlipRulesCard
          businessId={businessId}
          flipPack={flipPack}
          busy={busy}
          onBusy={onBusy}
          onError={onError}
          onSaved={onReload}
        />
      ) : null}

      {desk.pins.length === 0 ? (
        <div className="rounded-none border border-dashed border-border p-6 text-sm text-muted">
          <p className="font-medium text-foreground">No pins yet</p>
          <p className="mt-2 leading-6">
            When provisioning finishes, your crew drops starter notes here. Queue a routine on the Routines tab or wait
            for the next scheduled run.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {desk.pins.map((pin) => (
            <li key={`${pin.agentId}-${pin.path}`} className="rounded-none border border-border bg-card p-4">
              <p className="font-medium">{pin.title}</p>
              <p className="mt-1 text-xs text-muted">
                {pin.agentName} · {pin.role === "scout" ? "Scout" : "Matcher"} · {pin.description}
              </p>
              <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap font-sans text-sm leading-6 text-foreground">
                {pin.content}
              </pre>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FlipRulesCard({
  businessId,
  flipPack,
  busy,
  onBusy,
  onError,
  onSaved,
}: {
  businessId: string;
  flipPack: FlipPackSettings;
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (m: string) => void;
  onSaved: () => void;
}) {
  const [radiusKm, setRadiusKm] = useState(String(flipPack.radiusKm));
  const [minMarginPct, setMinMarginPct] = useState(String(flipPack.minMarginPct));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setRadiusKm(String(flipPack.radiusKm));
    setMinMarginPct(String(flipPack.minMarginPct));
  }, [flipPack]);

  const save = useCallback(async () => {
    onBusy(true);
    setSaved(false);
    const res = await fetch(`/api/businesses/${encodeURIComponent(businessId)}/flip-pack`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        radiusKm: Number(radiusKm),
        minMarginPct: Number(minMarginPct),
      }),
    });
    onBusy(false);
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      onError(body.error ?? "Could not save flip rules.");
      return;
    }
    setSaved(true);
    onSaved();
  }, [businessId, minMarginPct, onBusy, onError, onSaved, radiusKm]);

  return (
    <section className="rounded-none border border-accent/30 bg-accent-soft/40 p-4">
      <h3 className="text-sm font-medium">Your flip rules</h3>
      <p className="mt-1 text-xs text-muted">Cole uses these for searches and buy recommendations. You can change them anytime.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <p className="sm:col-span-3 text-sm text-muted">
          City from your profile: <span className="font-medium text-foreground">{flipPack.city}</span>
        </p>
        <FormField
          id="flip-radius"
          label="Max drive (km)"
          value={radiusKm}
          onChange={setRadiusKm}
          inputMode="numeric"
        />
        <FormField
          id="flip-margin"
          label="Minimum margin (%)"
          value={minMarginPct}
          onChange={setMinMarginPct}
          inputMode="numeric"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="button" className="rounded-none" disabled={busy} onClick={() => void save()}>
          Save rules
        </Button>
        {saved ? <span className="text-xs text-muted">Saved.</span> : null}
      </div>
    </section>
  );
}

function FormField({
  id,
  label,
  value,
  onChange,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  inputMode?: "numeric" | "text";
}) {
  return (
    <div>
      <label htmlFor={id} className="text-xs text-muted">
        {label}
      </label>
      <Input
        id={id}
        className="mt-1 rounded-none"
        value={value}
        inputMode={inputMode}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}