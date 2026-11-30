import type { Metadata } from "next";
import { Suspense } from "react";
import { TriageFlow } from "@/components/triage-flow";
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
  return (
    <Suspense fallback={<div className="min-h-full bg-background" />}>
      <TriageFlow magicLinkEnabled={supabaseConfigured()} initialSignedIn={Boolean(user)} />
    </Suspense>
  );
}
