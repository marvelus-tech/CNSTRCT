"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { AccountTab } from "@/components/command-center/account-tab";
import {
  BusinessesTab,
  MobileStickyStartBar,
  type BusinessRow,
} from "@/components/command-center/businesses-tab";
import { CommandCenterLayout } from "@/components/command-center/command-center-layout";
import type { CommandCenterTab } from "@/components/command-center/command-center-tabs";
import { useSessionUser } from "@/lib/use-session-user";

function CommandCenterInner() {
  const params = useSearchParams();
  const highlightId = params.get("new");
  const highlightRef = useRef<HTMLLIElement | null>(null);
  const [activeTab, setActiveTab] = useState<CommandCenterTab>("businesses");
  const [businesses, setBusinesses] = useState<BusinessRow[] | null>(null);
  const [bizLoading, setBizLoading] = useState(true);
  const [error, setError] = useState("");
  const sessionUser = useSessionUser();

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

  return (
    <CommandCenterLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      accountTabLabel={sessionUser?.label}
      mobileStickyStart={<MobileStickyStartBar />}
      businessesPanel={
        <BusinessesTab
          highlightId={highlightId}
          businesses={businesses}
          loading={bizLoading}
          error={error}
          highlightRef={highlightRef}
          onBusinessDestroyed={(id) => setBusinesses((prev) => (prev ? prev.filter((row) => row.id !== id) : prev))}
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