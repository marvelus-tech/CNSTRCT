import { OperationalFlowWheelLockup } from "@/components/operational-flow-wheel-lockup";
import { LandingSection } from "@/components/landing-section";
import {
  LANDING_OPERATIONAL_FLOW_COPY,
  LANDING_OPERATIONAL_FLOW_STEPS,
} from "@/lib/landing-operational-flow";

export function LandingOperationalFlow() {
  const { eyebrow, title, lead } = LANDING_OPERATIONAL_FLOW_COPY;

  return (
    <LandingSection
      id="operational-flow"
      variant="plain"
      aria-labelledby="operational-flow-title"
    >
      <div className="text-left">
        {/* Stacked below lg. From lg, copy sits left and the wheel sits right, both centred. */}
        <div className="operational-flow-split">
          <div className="rise max-w-xl operational-flow-split__copy">
            <p className="landing-eyebrow">{eyebrow}</p>
            <h2 id="operational-flow-title" className="landing-section-title mt-2 text-balance">
              {title}
            </h2>
            <p className="landing-section-lead mt-3 text-pretty">{lead}</p>
          </div>

          <div className="rise mt-10 md:mt-12 operational-flow-split__wheel">
            <OperationalFlowWheelLockup steps={LANDING_OPERATIONAL_FLOW_STEPS} />
          </div>
        </div>
      </div>
    </LandingSection>
  );
}
