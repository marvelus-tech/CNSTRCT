import Link from "next/link";
import { LandingSection } from "@/components/landing-section";
import { GrokBotFace, type GrokBotTone } from "@/components/grok-bot-face";
import { LANDING_PLAN_ORDER, landingDigitalWorkersCopy, OVERAGE_COPY, PLANS, type PlanId } from "@/lib/billing/plans";
import { cn } from "@/lib/utils";

/** Visual only: panel tint and bot tone per plan. Prices, features, and checkout links are unchanged. */
const PLAN_LOOK: Record<PlanId, { tone: GrokBotTone; seed: 0 | 1 | 2 }> = {
  starter: { tone: "gray-dark", seed: 0 },
  pro: { tone: "green", seed: 1 },
  scale: { tone: "gold", seed: 2 },
};

export function LandingPricing() {
  return (
    <LandingSection aria-label="BizOS pricing">
      <h2 className="landing-section-title">Funding your Biz</h2>
      <p className="landing-section-lead mt-2 max-w-2xl">
        Questionnaire free. You pay when BizOS spins up your bots and workspace.
      </p>
      <ul className="pricing-cards mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {LANDING_PLAN_ORDER.map((id) => {
          const plan = PLANS[id];
          const look = PLAN_LOOK[plan.id];
          const featured = plan.id === "pro";
          return (
            <li key={plan.id} className={cn("pricing-card", `pricing-card--${plan.id}`)}>
              <div className="pricing-card__panel" aria-hidden="true">
                <span className="pricing-card__dots">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
                <span className="pricing-card__bot">
                  <GrokBotFace size={104} seed={look.seed} lookBias="left" tone={look.tone} />
                </span>
              </div>
              <div className="pricing-card__inner">
                <p className="pricing-card__name">{plan.label}</p>
                <p className="pricing-card__price">
                  <span className="pricing-card__amount">${plan.priceUsd}</span>
                  <span className="pricing-card__suffix">/mo</span>
                </p>
                <ul className="pricing-card__features">
                  <li className="pricing-card__benefit">
                    {plan.maxBusinesses === 1 ? "1 business" : `Up to ${plan.maxBusinesses} businesses`}
                  </li>
                  <li>{landingDigitalWorkersCopy(plan)}</li>
                  <li className="pricing-card__accent">
                    {(plan.tokenCredits / 1000).toLocaleString()}k included work credits / month
                  </li>
                </ul>
                <Link
                  href={`/checkout?plan=${plan.id}`}
                  className={cn("pricing-card__cta", featured ? "pricing-card__cta--filled" : "pricing-card__cta--outline")}
                >
                  Choose {plan.label}
                  <span aria-hidden="true" className="pricing-card__arrow">
                    →
                  </span>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="landing-fine-print mt-6 max-w-3xl">{OVERAGE_COPY}</p>
    </LandingSection>
  );
}
