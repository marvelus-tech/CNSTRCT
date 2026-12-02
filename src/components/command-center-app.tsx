"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AccountTab } from "@/components/command-center/account-tab";
import { BusinessesTab, type BusinessRow } from "@/components/command-center/businesses-tab";
import { CommandCenterLayout } from "@/components/command-center/command-center-layout";
import type { CommandCenterTab } from "@/components/command-center/command-center-tabs";

type BusinessesFetchResult =
  | { kind: "unauthorized" }
  | { kind: "error"; message: string }
  | { kind: "ok"; businesses: BusinessRow[] };

async function fetchBusinessRows(): Promise<BusinessesFetchResult> {
  const response = await fetch("/api/businesses");
  if (response.status === 401) return { kind: "unauthorized" };
  const json = (await response.json()) as { businesses?: BusinessRow[]; error?: string };
  if (!response.ok) {
    return { kind: "error", message: json.error || "Could not load businesses." };
  }
  return { kind: "ok", businesses: json.businesses ?? [] };
}

function CommandCenterInner() {
  const params = useSearchParams();
  const highlightId = params.get("new");
  const highlightRef = useRef<HTMLLIElement | null>(null);
  const [activeTab, setActiveTab] = useState<CommandCenterTab>("businesses");
  const [businesses, setBusinesses] = useState<BusinessRow[] | null>(null);
  const [bizLoading, setBizLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPlatformChecklist, setShowPlatformChecklist] = useState(false);

  const applyBusinessFetch = (result: BusinessesFetchResult, options?: { silent?: boolean }) => {
    if (result.kind === "unauthorized") {
      setError("Sign in to open your command center.");
      setBusinesses([]);
    } else if (result.kind === "error") {
      setError(result.message);
      setBusinesses([]);
    } else {
      setError("");
      setBusinesses(result.businesses);
    }
    if (!options?.silent) setBizLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    void fetchBusinessRows().then((result) => {
      if (!cancelled) applyBusinessFetch(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const response = await fetch("/api/deployment/integrations");
      if (!response.ok || cancelled) return;
      const json = (await response.json()) as { deployment?: string };
      const forceShow = process.env.NEXT_PUBLIC_SHOW_PLATFORM_CHECKLIST === "true";
      const hideOnProd = json.deployment === "production";
      if (!cancelled) setShowPlatformChecklist(forceShow || !hideOnProd);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const CC_PROVISION_POLL_MS = 2500;

  const needsProvisionPoll = useMemo(
    () =>
      Boolean(
        businesses?.some(
          (row) =>
            row.provisionStatus === "pending" ||
            row.provisionStatus === "provisioning" ||
            row.provisionStatus === "partial" ||
            row.provisionStatus === "failed",
        ),
      ),
    [businesses],
  );

  useEffect(() => {
    if (!needsProvisionPoll) return undefined;
    const timer = window.setInterval(() => {
      void fetchBusinessRows().then((result) => {
        if (result.kind === "ok") setBusinesses(result.businesses);
      });
    }, CC_PROVISION_POLL_MS);
    return () => window.clearInterval(timer);
  }, [needsProvisionPoll]);

  useEffect(() => {
    if (highlightId && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [highlightId, businesses]);

  function refreshBusinesses(options?: { silent?: boolean }) {
    if (!options?.silent) setBizLoading(true);
    void fetchBusinessRows().then((result) => applyBusinessFetch(result, options));
  }

  return (
    <CommandCenterLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      businessesPanel={
        <BusinessesTab
          highlightId={highlightId}
          businesses={businesses}
          loading={bizLoading}
          error={error}
          highlightRef={highlightRef}
          showPlatformChecklist={showPlatformChecklist}
          onBusinessDestroyed={(id) => setBusinesses((prev) => (prev ? prev.filter((row) => row.id !== id) : prev))}
          onBusinessesRefresh={() => refreshBusinesses()}
        />
      }
      accountPanel={<AccountTab onGoToBusinesses={() => setActiveTab("businesses")} />}
    />
  );
}

export function CommandCenterApp() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-background" />}>
      <CommandCenterInner />
    </Suspense>
  );
}