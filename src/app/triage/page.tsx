import type { Metadata } from "next";
import { Suspense } from "react";
import { BetaGateScreen } from "@/components/beta/beta-gate-screen";
import { TriageFlow } from "@/components/triage-flow";
import { Wordmark } from "@/components/wordmark";
import { betaGateForUser } from "@/lib/beta-access";
import { TRIAGE_DESCRIPTION, TRIAGE_TITLE } from "@/lib/seo";
import { currentUser } from "@/lib/session";
import { supabaseConfigured } from "@/lib/supabase";

export const metadata: Metadata = {
  title: { absolute: TRIAGE_TITLE },
  description: TRIAGE_DESCRIPTION,
  alternates: { canonical: "/triage" },
  robots: { index: false, follow: false },
};

export default async function TriagePage() {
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
      <TriageFlow magicLinkEnabled={supabaseConfigured()} initialSignedIn={Boolean(user)} />
    </Suspense>
  );
}
