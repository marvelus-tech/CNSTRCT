import { LandingSection } from "@/components/landing-section";

const HEADLINE =
  "Your founding team helps you launch your biz, reach customers, and grow revenue.";

const LEAD =
  "Set a goal in your workspace. bizOS figures out what to do next, drafts outreach and content, and queues every send for your approval before it ships.";

export function LandingLaunchOutcome() {
  return (
    <LandingSection variant="default" afterHero aria-label="Launch your biz">
      <div className="rise mx-auto max-w-3xl text-center">
        <h2 className="landing-section-title text-pretty">{HEADLINE}</h2>
        <p className="landing-section-lead mx-auto mt-4 max-w-2xl text-pretty">{LEAD}</p>
      </div>
    </LandingSection>
  );
}