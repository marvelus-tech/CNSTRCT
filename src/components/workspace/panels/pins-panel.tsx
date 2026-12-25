"use client";

import { useEffect } from "react";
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
import { marketFromProfile } from "@/lib/market";

const PIN_TAB_HINT: Record<string, string> = {
  "content-clipping": "Ken keeps your queue and briefs here; you approve every publish in chat.",
  "marketplace-local-flip": "Cole keeps search and math pins here; you take photos and approve buys.",
  "marketplace-ship-flip": "Miles models freight on the worksheet; Ivy drafts listings for approval.",
  "liquidation-reseller": "Pax tracks lots; Lena drafts channel copy before you go live.",
  "amazon-influencer": "Trev watches products; Sage drafts scripts with disclosure lines.",
  "home-services": "Mara drafts trade partner notes; Jules prepares homeowner intros.",
};

function markPinsVisited(businessId: string, pins: DeskPayload["pins"]) {
  const latest = pinsLatestMtime(pins);
  if (latest == null) return;
  window.localStorage.setItem(pinsVisitedStorageKey(businessId), String(latest));
}

type PinsPanelProps = {
  desk: DeskPayload;
  businessId: string;
};

export function PinsPanel({ desk, businessId }: PinsPanelProps) {
  const isFlip = desk.business?.templateId === "marketplace-local-flip";
  const flipPack = desk.flipPack;
  const templateHint = (() => {
    const id = desk.business?.templateId;
    if (id === "home-services" && desk.profile) {
      const market = marketFromProfile(desk.profile);
      return `Mara drafts ${market.tradeSingular} notes; Jules prepares homeowner intros.`;
    }
    return id && PIN_TAB_HINT[id] ? PIN_TAB_HINT[id] : undefined;
  })();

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

      {isFlip && flipPack ? <FlipRulesReadOnly flipPack={flipPack} /> : null}

      {desk.pins.length === 0 ? (
        <WorkspaceSoftCard padded>
          <WorkspaceEmptyState
            title="No pins yet"
            body="When provisioning finishes, your crew drops starter notes here. Open Routines in the Bizzie chat panel to queue a run, or wait for the next scheduled sweep."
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

function FlipRulesReadOnly({ flipPack }: { flipPack: FlipPackSettings }) {
  return (
    <WorkspaceSoftCard padded className={cn("border-accent/35 bg-accent-soft/40")}>
      <h3 className="workspace-section-title text-sm">Flip rules (read-only)</h3>
      <p className="mt-1 text-xs text-muted">
        Cole maintains these on his computer. Ask Bizzie in chat if you want different radius or margin.
      </p>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted">City</dt>
          <dd className="font-medium">{flipPack.city}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Max drive</dt>
          <dd className="font-medium">{flipPack.radiusKm} km</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Minimum margin</dt>
          <dd className="font-medium">{flipPack.minMarginPct}%</dd>
        </div>
      </dl>
    </WorkspaceSoftCard>
  );
}