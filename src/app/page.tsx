import type { Metadata } from "next";
import { LandingHero } from "@/components/landing-hero";
import { LandingAlwaysOn } from "@/components/landing-always-on";
import { LandingPhoneNotifications } from "@/components/landing-phone-notifications";
import { LandingFoundingTeam } from "@/components/landing-founding-team";
import { LandingLaunchOutcome } from "@/components/landing-launch-outcome";
import { LandingOperationalFlow } from "@/components/landing-operational-flow";
import { LandingConnectors } from "@/components/landing-connectors";
import { LandingFaq } from "@/components/landing-faq";
import { LandingPricing } from "@/components/landing-pricing";
import { LandingProofStrip } from "@/components/landing-proof-strip";
import { LandingSiteNav } from "@/components/landing-site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";
import { currentUser } from "@/lib/session";
import { FAQS } from "@/lib/faq";
import { HOME_DESCRIPTION, HOME_TITLE } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const user = await currentUser();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "BizOS",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description: HOME_DESCRIPTION,
        offers: [
          { "@type": "Offer", name: "Starter", price: "89", priceCurrency: "USD" },
          { "@type": "Offer", name: "Pro", price: "149", priceCurrency: "USD" },
          { "@type": "Offer", name: "Scale", price: "379", priceCurrency: "USD" },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <div className="min-h-full bg-card">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="landing-first-screen flex flex-col max-md:min-h-svh">
        <header className="landing-site-header flex shrink-0 items-center justify-between px-4 py-4 sm:px-5 md:px-10">
          <Wordmark />
          <LandingSiteNav initialSignedIn={Boolean(user)} />
        </header>
        <LandingHero />
      </div>
      <main>
        <LandingLaunchOutcome />
        <LandingFoundingTeam />
        <LandingAlwaysOn />
        <LandingPhoneNotifications />
        <LandingOperationalFlow />
        <LandingProofStrip />
        <LandingConnectors />
        <LandingPricing />
        <LandingFaq />
      </main>
      <SiteFooter className="border-t-0 bg-card" />
    </div>
  );
}