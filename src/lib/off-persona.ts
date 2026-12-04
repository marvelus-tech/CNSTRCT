import type { Profile } from "@/lib/types";
import {
  recommendedTemplateId,
  resolveTemplateFit,
  sortedEligibleLiveIds,
  type TemplateFitRow,
} from "@/lib/template-fit";
import { consultationIntakeEnabled } from "@/lib/consultation-formspree";

export type OffPersonaReason = "idea_off_template" | "vertical_not_in_catalog" | "weak_template_match";

export type ConsultationMode = "redirect" | "banner" | "none";

export type OffPersonaSeverity = "soft" | "hard";

export type OffPersonaResult = {
  consultationRecommended: boolean;
  reasons: OffPersonaReason[];
  severity: OffPersonaSeverity;
  consultationMode: ConsultationMode;
};

const TEMPLATE_IDEA_KEYWORDS: Record<string, string[]> = {
  "content-clipping": [
    "clip",
    "clipping",
    "tiktok",
    "youtube",
    "creator",
    "content",
    "viral",
    "podcast",
    "shorts",
    "reel",
  ],
  "marketplace-local-flip": [
    "flip",
    "resell",
    "resale",
    "facebook",
    "marketplace",
    "craigslist",
    "garage sale",
    "thrift",
    "flipping",
  ],
  "marketplace-ship-flip": ["ship", "shipping", "arbitrage", "ebay", "fba", "online flip"],
  "liquidation-reseller": ["liquidation", "pallet", "bulk", "wholesale", "reseller", "inventory"],
  "amazon-influencer": ["amazon", "influencer", "affiliate", "storefront", "creator storefront"],
  "home-services": [
    "tradie",
    "plumber",
    "electrician",
    "handyman",
    "home service",
    "contractor",
    "repair",
    "match plumber",
  ],
};

const OFF_CATALOG_STRONG = [
  "restaurant",
  "cafe",
  "bakery",
  "saas",
  "software",
  "app store",
  "crypto",
  "franchise",
  "law firm",
  "clinic",
  "medical",
  "orthodontic",
  "onlyfans",
  "dentist",
  "payroll",
];

const OFF_CATALOG_SOFT = [
  "coaching business",
  "mobile dog",
  "dog grooming",
  "cookie stand",
  "food truck",
  "real estate brokerage",
];

export function normalizeIdeaText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function ideaMatchesLiveTemplate(ideaText: string): boolean {
  const normalized = normalizeIdeaText(ideaText);
  if (!normalized) return false;
  for (const keywords of Object.values(TEMPLATE_IDEA_KEYWORDS)) {
    for (const keyword of keywords) {
      if (normalized.includes(keyword)) return true;
    }
  }
  return false;
}

function combinedProfileText(profile: Profile): string {
  return normalizeIdeaText(
    [profile.interests, profile.skills, profile.ideaText, profile.constraints].filter(Boolean).join(" "),
  );
}

function countOffCatalogHits(text: string): { strong: number; soft: number } {
  let strong = 0;
  let soft = 0;
  for (const term of OFF_CATALOG_STRONG) {
    if (text.includes(term)) strong += 1;
  }
  for (const term of OFF_CATALOG_SOFT) {
    if (text.includes(term)) soft += 1;
  }
  return { strong, soft };
}

function ruleVerticalNotInCatalog(profile: Profile): boolean {
  const text = combinedProfileText(profile);
  const { strong, soft } = countOffCatalogHits(text);
  if (strong >= 1 && profile.hasIdea) return true;
  if (strong + soft >= 2) return true;
  return false;
}

function ruleWeakTemplateMatch(fit: TemplateFitRow[], recommended?: string): boolean {
  const eligible = fit.filter((row) => row.status === "eligible");
  if (eligible.length === 0) return false;
  if (recommended) return false;
  return eligible.every((row) => row.score === 0);
}

export function classifyOffPersona(profile: Profile, fit?: TemplateFitRow[]): OffPersonaResult {
  const rows = fit ?? resolveTemplateFit(profile);
  const recommended = recommendedTemplateId(rows);
  const reasons: OffPersonaReason[] = [];

  const idea = (profile.ideaText ?? "").trim();
  if (profile.hasIdea && normalizeIdeaText(idea).length >= 8 && !ideaMatchesLiveTemplate(idea)) {
    reasons.push("idea_off_template");
  }

  if (ruleVerticalNotInCatalog(profile)) {
    reasons.push("vertical_not_in_catalog");
  }

  if (ruleWeakTemplateMatch(rows, recommended)) {
    reasons.push("weak_template_match");
  }

  const hasHard = reasons.some((r) => r === "idea_off_template" || r === "vertical_not_in_catalog");

  let consultationMode: ConsultationMode = "none";
  if (hasHard) {
    consultationMode = "redirect";
  } else if (reasons.includes("weak_template_match")) {
    consultationMode = "banner";
  }

  const consultationRecommended = reasons.length > 0;

  if (!consultationIntakeEnabled()) {
    return {
      consultationRecommended: false,
      reasons: [],
      severity: "hard",
      consultationMode: "none",
    };
  }

  return {
    consultationRecommended,
    reasons,
    severity: consultationRecommended ? (hasHard ? "hard" : "soft") : "soft",
    consultationMode: consultationRecommended ? consultationMode : "none",
  };
}

export function triageSummaryForIntake(profile: Profile, reasons: OffPersonaReason[]): string {
  const eligible = sortedEligibleLiveIds(resolveTemplateFit(profile));
  return JSON.stringify({
    location: profile.location,
    space: profile.space,
    capital: profile.capital,
    trades: profile.trades,
    interests: profile.interests,
    skills: profile.skills,
    hasIdea: profile.hasIdea,
    ideaText: profile.ideaText,
    constraints: profile.constraints,
    offPersonaReasons: reasons,
    eligibleLiveTemplateIds: eligible,
  });
}