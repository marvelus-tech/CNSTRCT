import type { Metadata } from "next";
import { Suspense } from "react";
import { BetaGateScreen } from "@/components/beta/beta-gate-screen";
import { OpportunityBoard } from "@/components/opportunity-board";
import { Wordmark } from "@/components/wordmark";
import { betaGateForUser } from "@/lib/beta-access";
import { OPPORTUNITIES_DESCRIPTION, OPPORTUNITIES_TITLE } from "@/lib/seo";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: { absolute: OPPORTUNITIES_TITLE },
  description: OPPORTUNITIES_DESCRIPTION,
  alternates: { canonical: "/opportunities" },
  robots: { index: false, follow: false },
};

export default async function OpportunitiesPage() {
  const user = await currentUser();
  const gate = await betaGateForUser(user);
  if (gate) {
    return (
      <div className="min-h-full bg-background">
        <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <Wordmark />
        </header>
        <main>
          <BetaGateScreen gate={gate} />
        </main>
      </div>
    );
  }
  return (
    <Suspense fallback={<div className="min-h-full bg-background" />}>
      <OpportunityBoard initialSignedIn={Boolean(user)} />
    </Suspense>
  );
}
