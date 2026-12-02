"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccountTab } from "@/components/command-center/account-tab";
import { BusinessesTab, type BusinessRow } from "@/components/command-center/businesses-tab";
import { CommandCenterLayout } from "@/components/command-center/command-center-layout";
import type { CommandCenterTab } from "@/components/command-center/command-center-tabs";
function CommandCenterInner() {
  const params = useSearchParams();
  const highlightId = params.get("new");
  const highlightRef = useRef<HTMLLIElement | null>(null);
  const [activeTab, setActiveTab] = useState<CommandCenterTab>("businesses");
  const [businesses, setBusinesses] = useState<BusinessRow[] | null>(null);
  const [bizLoading, setBizLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBusinesses = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) setBizLoading(true);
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
  }, []);

  useEffect(() => {
    void loadBusinesses();
  }, [loadBusinesses]);

  const needsProvisionPoll = useMemo(
    () =>
      Boolean(
        businesses?.some(
          (row) => row.provisionStatus === "pending" || row.provisionStatus === "provisioning",
        ),
      ),
    [businesses],
  );

  useEffect(() => {
    if (!needsProvisionPoll) return undefined;
    const timer = window.setInterval(() => {
      void loadBusinesses({ silent: true });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [needsProvisionPoll, loadBusinesses]);

  useEffect(() => {
    if (highlightId && highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [highlightId, businesses]);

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
          onBusinessDestroyed={(id) => setBusinesses((prev) => (prev ? prev.filter((row) => row.id !== id) : prev))}
          onBusinessesRefresh={() => void loadBusinesses()}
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