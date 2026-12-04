import { LandingConnectorsOrbit } from "@/components/landing-connectors-orbit";
import { LandingSection } from "@/components/landing-section";

const CONNECTORS_HEADLINE = "Your tools, wired into your biz";
const CONNECTORS_LEAD =
  "Find prospects, connect the accounts you already use, and let your founding team work in the apps you trust. No stack lecture required.";

export function LandingConnectors() {
  return (
    <LandingSection
      aria-label="Connect the apps and accounts you already use"
      className="[&>div]:max-w-6xl"
    >
      <div className="flex flex-col items-center gap-8 md:gap-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="landing-section-title text-pretty">{CONNECTORS_HEADLINE}</h2>
          <p className="landing-section-lead mt-3 text-pretty">{CONNECTORS_LEAD}</p>
        </div>
        <div className="connectors-orbit-layout w-full">
          <LandingConnectorsOrbit />
        </div>
      </div>
    </LandingSection>
  );
}