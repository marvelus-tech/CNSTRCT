import { cityOf, liveCardCopyForTemplate, type TemplateId } from "@/lib/copy";
import {
  recommendedTemplateId,
  resolveTemplateFit,
  sortedEligibleLiveIds,
  type LiveTemplateId,
} from "@/lib/template-fit";
import {
  classifyOffPersona,
  triageSummaryForIntake,
  type ConsultationMode,
  type OffPersonaReason,
} from "@/lib/off-persona";
import type { Profile } from "@/lib/types";
import { TEMPLATES } from "@/lib/templates";

export type OpportunityCard = {
  id: string;
  live: boolean;
  title: string;
  pitch: string;
  name?: string;
  summary?: string;
  riskLabel?: string;
  capitalLabel?: string;
  bestFit?: boolean;
};

export type ExcludedPath = {
  id: string;
  title: string;
  reason: string;
};

export type OpportunityPreview = {
  cards: OpportunityCard[];
  excluded: ExcludedPath[];
  recommendedId?: string;
  consultationRecommended: boolean;
  consultationMode: ConsultationMode;
  consultationReasons: OffPersonaReason[];
  triageSummaryForIntake: string;
};

function cardForTemplateRow(profile: Profile, templateId: string) {
  const template = TEMPLATES.find((item) => item.id === templateId);
  if (!template) return null;
  const city = cityOf(profile.location);
  const chips =
    template.riskLabel || template.capitalLabel
      ? { riskLabel: template.riskLabel, capitalLabel: template.capitalLabel }
      : undefined;
  if (template.live) {
    const live = liveCardCopyForTemplate(profile, template.id as TemplateId);
    return {
      id: template.id,
      live: true as const,
      title: live.title,
      name: live.name,
      summary: live.summary,
      pitch: live.summary,
      ...chips,
    };
  }
  return {
    id: template.id,
    live: false as const,
    title: template.title,
    pitch: `${template.pitch} Coming soon in ${city}.`,
    ...chips,
  };
}

export function opportunityPreviewForProfile(profile: Profile): OpportunityPreview {
  const fit = resolveTemplateFit(profile);
  const recommended = recommendedTemplateId(fit);
  const eligibleOrder = sortedEligibleLiveIds(fit);

  const eligibleCards: OpportunityCard[] = [];
  for (const templateId of eligibleOrder) {
    const built = cardForTemplateRow(profile, templateId);
    if (built?.live) {
      eligibleCards.push({
        ...built,
        bestFit: recommended === templateId,
      });
    }
  }

  const soonCards: OpportunityCard[] = [];
  for (const template of TEMPLATES) {
    if (!template.live) {
      const built = cardForTemplateRow(profile, template.id);
      if (built) soonCards.push(built);
    }
  }

  const excluded: ExcludedPath[] = fit
    .filter((row) => row.status === "excluded")
    .map((row) => {
      const template = TEMPLATES.find((item) => item.id === row.templateId);
      return {
        id: row.templateId,
        title: template?.title ?? row.templateId,
        reason: row.reason ?? "Did not fit your answers.",
      };
    });

  const offPersona = classifyOffPersona(profile, fit);

  return {
    cards: [...eligibleCards, ...soonCards],
    excluded,
    recommendedId: recommended,
    consultationRecommended: offPersona.consultationRecommended,
    consultationMode: offPersona.consultationMode,
    consultationReasons: offPersona.reasons,
    triageSummaryForIntake: triageSummaryForIntake(profile, offPersona.reasons),
  };
}

/** @deprecated Prefer opportunityPreviewForProfile for API responses. */
export function opportunityCardsForProfile(profile: Profile): OpportunityCard[] {
  return opportunityPreviewForProfile(profile).cards;
}

export function eligibleLiveIdsForProfile(profile: Profile): LiveTemplateId[] {
  return sortedEligibleLiveIds(resolveTemplateFit(profile));
}