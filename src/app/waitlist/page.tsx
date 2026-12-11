import type { Metadata } from "next";
import { LandingSiteNav } from "@/components/landing-site-nav";
import { SiteFooter } from "@/components/site-footer";
import { WaitlistForm } from "@/components/waitlist/waitlist-form";
import { Wordmark } from "@/components/wordmark";
import { WAITLIST_DESCRIPTION, WAITLIST_TITLE } from "@/lib/seo";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: { absolute: WAITLIST_TITLE },
  description: WAITLIST_DESCRIPTION,
  alternates: { canonical: "/waitlist" },
};

export default async function WaitlistPage() {
  const user = await currentUser();

  return (
    <div className="flex min-h-svh flex-col bg-card">
      <header className="landing-site-header flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-4 sm:px-5 md:px-10">
        <Wordmark />
        <LandingSiteNav initialSignedIn={Boolean(user)} />
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-10 sm:px-5 md:px-10">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Join the BizOS waitlist</h1>
        <div className="mt-8">
          <WaitlistForm defaultSourcePage="/waitlist" />
        </div>
      </main>
      <SiteFooter className="mt-auto border-t-0 bg-card" />
    </div>
  );
}