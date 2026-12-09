import type { Metadata } from "next";
import { ContactFeedbackScreen } from "@/components/contact/contact-feedback-screen";
import { LandingSiteNav } from "@/components/landing-site-nav";
import { SiteFooter } from "@/components/site-footer";
import { Wordmark } from "@/components/wordmark";
import { CONTACT_DESCRIPTION, CONTACT_TITLE } from "@/lib/seo";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: { absolute: CONTACT_TITLE },
  description: CONTACT_DESCRIPTION,
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const user = await currentUser();

  return (
    <div className="min-h-full bg-card">
      <header className="landing-site-header contact-site-header flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-4 sm:px-5 md:px-10">
        <Wordmark />
        <LandingSiteNav initialSignedIn={Boolean(user)} />
      </header>
      <main className="contact-main px-4 pb-10 pt-6 sm:px-5 md:px-10">
        <h1 className="mx-auto max-w-4xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Contact us
        </h1>
        <div className="mx-auto mt-6 max-w-4xl">
          <ContactFeedbackScreen />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}