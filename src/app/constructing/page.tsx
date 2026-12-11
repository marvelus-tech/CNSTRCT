import { Suspense } from "react";
import { BetaGateScreen } from "@/components/beta/beta-gate-screen";
import { Wordmark } from "@/components/wordmark";
import { betaGateForUser } from "@/lib/beta-access";
import { currentUser } from "@/lib/session";

import { ConstructingView } from "./constructing-view";

export default async function ConstructingPage() {
  const user = await currentUser();
  const gate = await betaGateForUser(user);
  if (gate) {
    return (
      <div className="min-h-full bg-background">
        <header className="flex items-center justify-between px-5 py-4 md:px-10">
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
      <ConstructingView />
    </Suspense>
  );
}