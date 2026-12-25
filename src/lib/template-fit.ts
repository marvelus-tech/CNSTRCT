import { LIVE_TEMPLATE_IDS } from "@/lib/copy";
import { tradeExclusionLine } from "@/lib/market";
import type { Capital, Profile, Space } from "@/lib/types";

export type LiveTemplateId = (typeof LIVE_TEMPLATE_IDS)[number];

export type FitStatus = "eligible" | "excluded";

export interface TemplateFitRow {
  templateId: LiveTemplateId;
  status: FitStatus;
  score: number;
  reason?: string;
  catalogOrder: number;
}

export interface EvaluateFitOptions {
  /** When every live path is excluded, allow marketplace-ship-flip despite capital:none. */
  relaxShipFlipCapital?: boolean;
}

const SPACE_TIGHT: Space[] = ["none", "corner"];

function spaceAtLeastSpareRoom(space: Space): boolean {
  return space === "spare-room" || space === "garage";
}

function capitalHasFloat(capital: Capital): boolean {
  return capital !== "none";
}

function hardExcludeReason(profile: Profile, templateId: LiveTemplateId, opts: EvaluateFitOptions): string | undefined {
  switch (templateId) {
    case "home-services":
      if (profile.trades === "no") return tradeExclusionLine(profile);
      return undefined;
    case "liquidation-reseller":
      if (SPACE_TIGHT.includes(profile.space)) {
        return "Needs room to stage pallets or bulky inventory.";
      }
      if (profile.capital === "none") return "Pallet buys need startup cash.";
      return undefined;
    case "marketplace-ship-flip":
      if (profile.space === "none") {
        return "Shippable flips need somewhere to pack and store.";
      }
      if (profile.capital === "none" && !opts.relaxShipFlipCapital) {
        return "You need a small float for buys and shipping.";
      }
      return undefined;
    default:
      return undefined;
  }
}

function softScore(profile: Profile, templateId: LiveTemplateId): number {
  let score = 0;
  switch (templateId) {
    case "home-services":
      if (profile.trades === "yes" || profile.trades === "maybe") score += 2;
      break;
    case "liquidation-reseller":
      if (spaceAtLeastSpareRoom(profile.space) && (profile.capital === "100-500" || profile.capital === "more")) {
        score += 2;
      }
      break;
    case "marketplace-ship-flip":
      if (spaceAtLeastSpareRoom(profile.space) && capitalHasFloat(profile.capital)) score += 2;
      break;
    case "marketplace-local-flip":
      if (profile.capital === "none" || profile.capital === "under-100") score += 2;
      break;
    case "content-clipping":
    case "amazon-influencer":
      if (profile.space === "none" || profile.space === "corner") score += 2;
      break;
    default:
      break;
  }
  return score;
}

export function evaluateTemplateFit(profile: Profile, opts: EvaluateFitOptions = {}): TemplateFitRow[] {
  return LIVE_TEMPLATE_IDS.map((templateId, catalogOrder) => {
    const reason = hardExcludeReason(profile, templateId, opts);
    if (reason) {
      return { templateId, status: "excluded" as const, score: 0, reason, catalogOrder };
    }
    return {
      templateId,
      status: "eligible" as const,
      score: softScore(profile, templateId),
      catalogOrder,
    };
  });
}

export function resolveTemplateFit(profile: Profile): TemplateFitRow[] {
  let results = evaluateTemplateFit(profile);
  const hasEligible = results.some((row) => row.status === "eligible");
  if (!hasEligible) {
    results = evaluateTemplateFit(profile, { relaxShipFlipCapital: true });
  }
  return results;
}

export function sortedEligibleLiveIds(fit: TemplateFitRow[]): LiveTemplateId[] {
  return fit
    .filter((row) => row.status === "eligible")
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.catalogOrder - b.catalogOrder;
    })
    .map((row) => row.templateId);
}

export function recommendedTemplateId(fit: TemplateFitRow[]): LiveTemplateId | undefined {
  const eligible = fit
    .filter((row) => row.status === "eligible")
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.catalogOrder - b.catalogOrder;
    });
  if (eligible.length < 2) return undefined;
  if (eligible[0]!.score > eligible[1]!.score) return eligible[0]!.templateId;
  return undefined;
}

export function constructAllowedForTemplate(
  profile: Profile,
  templateId: string,
): { ok: true } | { ok: false; reason: string } {
  if (!(LIVE_TEMPLATE_IDS as readonly string[]).includes(templateId)) {
    return { ok: false, reason: "That template is not live yet." };
  }
  const fit = resolveTemplateFit(profile);
  const row = fit.find((entry) => entry.templateId === templateId);
  if (!row || row.status === "excluded") {
    return { ok: false, reason: row?.reason ?? "That path did not fit your triage answers." };
  }
  return { ok: true };
}
