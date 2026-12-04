"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  FLIP_PHOTO_CHECKLIST,
  marginPct,
  marginUsd,
  type FlipPackSettings,
  type FlipSpendFields,
  withinRadius,
} from "@/lib/flip-pack";

export function FlipSpendApprovalBody({
  flip,
  flipPack,
  matcherName,
}: {
  flip: FlipSpendFields;
  flipPack: FlipPackSettings;
  matcherName: string;
}) {
  const ask = flip.askUsd ?? flip.amountUsd;
  const resale = flip.resaleUsd;
  const pickup = flip.pickupUsd ?? 0;
  const pct =
    resale != null && ask != null ? marginPct(resale, ask, pickup) : null;
  const usd = resale != null && ask != null ? marginUsd(resale, ask, pickup) : null;
  const marginOk = pct != null && pct >= flipPack.minMarginPct;
  const marginWarn = pct != null && pct < flipPack.minMarginPct && pct >= flipPack.minMarginPct - 8;
  const distanceOk =
    flip.distanceKm == null ? null : withinRadius(flip.distanceKm, flipPack.radiusKm);
  const [photosOpen, setPhotosOpen] = useState(false);

  return (
    <div className="mt-3 space-y-4 text-sm">
      {flip.itemLabel ? (
        <p>
          <span className="text-xs uppercase tracking-wide text-muted">Item</span>
          <br />
          {flip.itemLabel}
        </p>
      ) : null}
      <dl className="grid gap-3 sm:grid-cols-2">
        <MoneyRow label="Ask price" value={ask} />
        {resale != null ? <MoneyRow label="Resale estimate" value={resale} /> : null}
        {flip.pickupUsd != null ? <MoneyRow label="Pickup cost" value={flip.pickupUsd} /> : null}
        {usd != null && pct != null ? (
          <StatusRow
            label="Margin"
            value={`$${usd.toFixed(0)} (${pct}%)`}
            tone={marginOk ? "ok" : marginWarn ? "warn" : "bad"}
            hint={`Your minimum is ${flipPack.minMarginPct}%`}
          />
        ) : null}
        {flip.distanceKm != null ? (
          <StatusRow
            label="Distance"
            value={`${flip.distanceKm} km`}
            tone={distanceOk ? "ok" : "bad"}
            hint={`Your max is ${flipPack.radiusKm} km`}
          />
        ) : null}
      </dl>
      {flip.purpose ? (
        <p className="text-muted leading-6">{flip.purpose}</p>
      ) : null}
      <details open={photosOpen} onToggle={(e) => setPhotosOpen((e.target as HTMLDetailsElement).open)}>
        <summary className="cursor-pointer text-xs font-medium uppercase tracking-wide text-muted">
          Photos you still owe
        </summary>
        <ul className="mt-2 list-inside list-disc text-sm leading-6 text-muted">
          {FLIP_PHOTO_CHECKLIST.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
      <p className="text-xs leading-5 text-muted">
        After you buy, shoot the list in Pins (Photo shot list) before {matcherName} posts anything.
      </p>
    </div>
  );
}

function MoneyRow({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="font-medium">${value.toFixed(0)}</dd>
    </div>
  );
}

function StatusRow({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: string;
  tone: "ok" | "warn" | "bad";
  hint: string;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd
        className={cn(
          "font-medium",
          tone === "ok" && "text-emerald-700 dark:text-emerald-400",
          tone === "warn" && "text-amber-700 dark:text-amber-400",
          tone === "bad" && "text-danger",
        )}
      >
        {value}
      </dd>
      <p className="text-xs text-muted">{hint}</p>
    </div>
  );
}