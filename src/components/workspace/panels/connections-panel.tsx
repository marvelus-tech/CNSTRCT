"use client";

import { Button } from "@/components/ui/button";
import type { DeskPayload } from "@/lib/desk";

export function ConnectionsPanel({
  desk,
  businessId,
  busy,
  onError,
  onBusy,
}: {
  desk: DeskPayload;
  businessId: string;
  busy: boolean;
  onError: (message: string) => void;
  onBusy: (value: boolean) => void;
}) {
  return (
    <div className="space-y-3 text-sm">
      <ul className="space-y-3">
        {desk.connections.apps.map((item) => (
          <li key={item.toolkit}>
            <p className="font-medium capitalize">{item.toolkit}</p>
            <p className="text-muted">{item.state.replaceAll("_", " ")}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">
        Gmail send is not available in this MVP. An approved draft stays in the local outbox and is not sent.
      </p>
      {desk.connections.composioConfigured &&
      desk.connections.apps.some((item) => item.toolkit === "gmail" && item.state === "not_connected") ? (
        <Button
          type="button"
          size="sm"
          className="w-full rounded-none sm:w-auto"
          disabled={busy}
          onClick={() =>
            void (async () => {
              onBusy(true);
              const res = await fetch(`/api/businesses/${businessId}/connections`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ toolkit: "gmail" }),
              });
              const json = (await res.json()) as { redirectUrl?: string; error?: string };
              onBusy(false);
              if (json.redirectUrl) window.location.href = json.redirectUrl;
              else if (json.error) onError(json.error);
            })()
          }
        >
          Connect Gmail
        </Button>
      ) : null}
      <details className="rounded-none border border-border bg-background p-3">
        <summary className="cursor-pointer text-xs font-medium text-foreground">Advanced scopes</summary>
        <ul className="mt-2 space-y-2 text-xs text-muted">
          {desk.connections.scopes.map((scope) => (
            <li key={scope.role}>
              {scope.role}: {scope.tools.length ? scope.tools.join(", ") : "no Composio tools"} ({scope.session})
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}