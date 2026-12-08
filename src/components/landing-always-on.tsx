import { LandingSection } from "@/components/landing-section";

const BLOCKS = [
  {
    title: "Around the clock.",
    body: "bizOS stays on the goal. It runs ads, reaches new customers, and answers replies after you have signed off.",
  },
  {
    title: "Its own apps.",
    body: "Agents work in their own Mail, Messages, Contacts, Ads, Social, Code, Wallet, and Files. Nothing runs on your personal accounts.",
  },
  {
    title: "Right model for the job.",
    body: "bizOS uses more than one model and picks the one that fits the task.",
  },
] as const;

/**
 * Band under How it works.
 * One column below the md breakpoint so a 390px phone stacks.
 * Three columns from md, inside the section's max width, so each line stays short.
 */
export function LandingAlwaysOn() {
  return (
    <LandingSection id="always-on" variant="plain" aria-labelledby="always-on-title">
      <div className="rise">
        <p className="landing-eyebrow">Always on</p>
        <h2 id="always-on-title" className="landing-section-title mt-2 max-w-3xl text-pretty">
          It keeps working after you close the laptop.
        </h2>
      </div>

      <ul className="mt-8 grid gap-10 md:mt-12 md:grid-cols-3 md:gap-12">
        {BLOCKS.map((block) => (
          <li key={block.title} className="rise min-w-0">
            <h3 className="how-step-title">{block.title}</h3>
            <p className="how-step-lead mt-2 text-pretty">{block.body}</p>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
