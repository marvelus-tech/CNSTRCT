import { OperationalFlowHexLockup } from "@/components/operational-flow-hex-lockup";
import { LandingSection } from "@/components/landing-section";
import {
  LANDING_OPERATIONAL_FLOW_COPY,
  LANDING_OPERATIONAL_FLOW_STEPS,
} from "@/lib/landing-operational-flow";

export function LandingOperationalFlow() {
  const { eyebrow, title, lead, diagramKicker, footnote } = LANDING_OPERATIONAL_FLOW_COPY;

  return (
    <LandingSection
      id="operational-flow"
      variant="plain"
      aria-labelledby="operational-flow-title"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="rise">
          <p className="landing-eyebrow">{eyebrow}</p>
          <h2 id="operational-flow-title" className="landing-section-title mt-2">
            {title}
          </h2>
          <p className="landing-section-lead mx-auto mt-3 max-w-2xl text-pretty">{lead}</p>
        </div>

        <p className="landing-caption rise mt-10 md:mt-12">{diagramKicker}</p>

        <div className="mt-6 min-h-[4.5rem] md:mt-8">
          <OperationalFlowHexLockup steps={LANDING_OPERATIONAL_FLOW_STEPS} />
        </div>

        <p className="landing-fine-print mx-auto mt-10 max-w-2xl text-pretty md:mt-12">{footnote}</p>
      </div>
    </LandingSection>
  );
}