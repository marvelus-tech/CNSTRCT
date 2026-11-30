"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { BusinessHexMark } from "@/components/business-hex-mark";
import { draftToProfileBody, type TriageDraft } from "@/lib/triage-draft";
import { readPrefersReducedMotion, triageMatchingSplashDelayMs } from "@/lib/triage-matching-splash-timing";

export function TriageMatchingSplash({
  onDone,
  prefetch = true,
  draft,
}: {
  onDone: () => void;
  prefetch?: boolean;
  draft: TriageDraft;
}) {
  const rawId = useId();
  const gradientId = useMemo(() => `matching-hex-gradient-${rawId.replace(/:/g, "")}`, [rawId]);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const delay = triageMatchingSplashDelayMs(readPrefersReducedMotion());
    const timer = window.setTimeout(() => onDoneRef.current(), delay);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!prefetch) return;
    void fetch("/api/opportunities/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draftToProfileBody(draft)),
    }).catch(() => undefined);
  }, [draft, prefetch]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="matching-splash-rise mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 py-16 sm:min-h-[60vh] sm:px-5"
    >
      <div className="matching-splash-lockup flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
        <BusinessHexMark
          className="matching-splash-hex"
          shapeClassName="matching-splash-hex__shape"
          shapeStyle={{ fill: `url(#${gradientId})` }}
          aria-hidden
          defs={
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%" gradientUnits="userSpaceOnUse">
              <stop offset="0%" className="matching-splash-hex__stop matching-splash-hex__stop--a" />
              <stop offset="35%" className="matching-splash-hex__stop matching-splash-hex__stop--b" />
              <stop offset="68%" className="matching-splash-hex__stop matching-splash-hex__stop--c" />
              <stop offset="100%" className="matching-splash-hex__stop matching-splash-hex__stop--d" />
            </linearGradient>
          }
        />
        <div className="matching-splash-copy text-center sm:text-left">
          <p className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Matching you to live paths.
          </p>
          <p className="mt-1 text-sm text-muted">From your answers.</p>
        </div>
      </div>
    </div>
  );
}