import Image from "next/image";
import { Instrument_Serif } from "next/font/google";
import { LandingSection } from "@/components/landing-section";
import { cn } from "@/lib/utils";

/** Editorial serif for the poster cards only. Loaded with this section. */
const posterSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const COMPUTER_SRC = "/brand/hero-computer.webp";

const CARDS = [
  {
    index: "01",
    tone: "periwinkle",
    headline: "Still working after you sign off.",
    support: "bizOS stays on the goal. It runs ads, reaches new customers, and answers replies.",
    crop: "always-on-poster__computer--close",
  },
  {
    index: "02",
    tone: "blush",
    headline: "Its own apps. Your accounts stay yours.",
    support:
      "Agents work in their own Mail, Messages, Contacts, Ads, Social, Code, Wallet, and Files. Nothing runs on your personal accounts.",
    crop: "always-on-poster__computer--small",
  },
  {
    index: "03",
    tone: "sage",
    headline: "The right model for every job.",
    support: "bizOS uses more than one model and picks the one that fits the task.",
    crop: "always-on-poster__computer--mid",
  },
] as const;

/**
 * Band under How it works.
 * Three poster cards: one column on phones, two plus one on tablets, three across from lg.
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

      <ul className={cn("always-on-posters mt-8 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-5 lg:grid-cols-3", posterSerif.className)}>
        {CARDS.map((card, i) => (
          <li
            key={card.index}
            className={cn(
              "always-on-poster rise",
              `always-on-poster--${card.tone}`,
              i === 2 && "md:col-span-2 lg:col-span-1",
            )}
          >
            <span className="always-on-poster__index" aria-hidden="true">
              {card.index}
            </span>
            <h3 className="always-on-poster__headline">{card.headline}</h3>
            <p className="always-on-poster__support">{card.support}</p>
            <Image
              className={cn("always-on-poster__computer", card.crop)}
              src={COMPUTER_SRC}
              alt="The bizOS computer"
              width={419}
              height={480}
              sizes="(min-width: 1024px) 220px, (min-width: 768px) 260px, 200px"
            />
            <span className="always-on-poster__mark" aria-hidden="true">
              ✱
            </span>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
