"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DeskPayload } from "@/lib/desk";
import type { FlipPackSettings } from "@/lib/flip-pack";
import { pinsLatestMtime, pinsVisitedStorageKey } from "@/lib/workspace-pin-visit";
import {
  WorkspaceEmptyState,
  WorkspacePage,
  WorkspaceSectionHeader,
  WorkspaceSoftCard,
} from "@/components/workspace/layout";
import { Pin } from "lucide-react";
import { cn } from "@/lib/utils";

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
  const templateHint =
    desk.business?.templateId && PIN_TAB_HINT[desk.business.templateId]
      ? PIN_TAB_HINT[desk.business.templateId]
      : undefined;

  useEffect(() => {
    markPinsVisited(businessId, desk.pins);
  }, [businessId, desk.pins]);

  return (
    <WorkspacePage data-testid="workspace-pins-panel">
      <WorkspaceSectionHeader
        title="Pins your crew maintains"
        subtitle="Read-only notes from your specialists. They update these on their computer; you approve sends and spends in chat."
        count={desk.pins.length}
        icon={<Pin aria-hidden />}
      />
      {templateHint ? (
        <p className="-mt-2 text-sm text-muted">{templateHint}</p>
      ) : null}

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
        <WorkspaceSoftCard padded>
          <WorkspaceEmptyState
            title="No pins yet"
            body="When provisioning finishes, your crew drops starter notes here. Queue a routine on the Routines tab or wait for the next scheduled run."
          />
        </WorkspaceSoftCard>
      ) : (
        <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
          {desk.pins.map((pin) => (
            <li key={`${pin.agentId}-${pin.path}`}>
              <WorkspaceSoftCard padded className="h-full">
                <p className="font-medium text-foreground">{pin.title}</p>
                <p className="mt-1 text-xs text-muted">
                  {pin.agentName} · {pin.role === "scout" ? "Scout" : "Matcher"} · {pin.description}
                </p>
                <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap font-sans text-sm leading-6 text-foreground">
                  {pin.content}
                </pre>
              </WorkspaceSoftCard>
            </li>
          ))}
        </ul>
      )}
    </WorkspacePage>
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
    <WorkspaceSoftCard
      padded
      className={cn(
        "border-accent/35 bg-accent-soft/40",
      )}
    >
      <h3 className="workspace-section-title text-sm">Your flip rules</h3>
      <p className="mt-1 text-xs text-muted">
        Cole uses these for searches and buy recommendations. You can change them anytime.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <p className="text-sm text-muted sm:col-span-3">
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
        <Button type="button" disabled={busy} onClick={() => void save()}>
          Save rules
        </Button>
        {saved ? <span className="text-xs text-muted">Saved.</span> : null}
      </div>
    </WorkspaceSoftCard>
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
      <Input id={id} className="mt-1" value={value} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}