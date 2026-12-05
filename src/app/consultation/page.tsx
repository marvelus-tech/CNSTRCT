import type { Metadata } from "next";
import { Suspense } from "react";
import { ConsultationIntakeScreen } from "@/components/consultation-intake-screen";
import { CONSULTATION_DESCRIPTION, CONSULTATION_TITLE } from "@/lib/seo";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: { absolute: CONSULTATION_TITLE },
  description: CONSULTATION_DESCRIPTION,
  alternates: { canonical: "/consultation" },
  robots: { index: false, follow: false },
};

export default async function ConsultationPage() {
  const user = await currentUser();
  return (
    <Suspense fallback={<div className="min-h-full bg-background" />}>
      <ConsultationIntakeScreen initialSignedIn={Boolean(user)} />
    </Suspense>
  );
}