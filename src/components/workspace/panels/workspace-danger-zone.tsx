"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { customerDestroyError, customerSafeOwnerError } from "@/lib/agent/customer-provisioning-copy";
import { Button } from "@/components/ui/button";

export function WorkspaceDangerZone({
  businessId,
  businessName,
  onError,
  onHaltDeskPolling,
}: {
  businessId: string;
  businessName: string;
  onError: (message: string) => void;
  onHaltDeskPolling?: () => void;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function deleteBusiness() {
    setBusy(true);
    onError("");
    onHaltDeskPolling?.();
    const response = await fetch("/api/desk/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId }),
    });
    if (!response.ok) {
      const json = (await response.json().catch(() => null)) as { error?: string } | null;
      onError(
        customerSafeOwnerError(json?.error || "", customerDestroyError("generic")),
      );
      setBusy(false);
      return;
    }
    router.push("/triage");
  }

  return (
    <details className="workspace-soft-card mt-2 border-danger/35 bg-background">
      <summary className="cursor-pointer px-4 py-3 text-xs font-medium text-muted">Manage deletion</summary>
      <div className="space-y-3 border-t border-danger/20 px-4 py-3">
        <p className="text-xs leading-5 text-muted">
          Deletes {businessName}, its agents, connections, and sandbox computer, then sends you back through triage to
          start fresh. This cannot be undone.
        </p>
        {confirming ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <p className="text-xs text-foreground">Remove this biz permanently?</p>
            <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={busy}
                onClick={() => void deleteBusiness()}
              >
                {busy ? "Deleting…" : "Yes, delete this biz"}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => setConfirming(true)}
          >
            Delete this biz
          </Button>
        )}
      </div>
    </details>
  );
}