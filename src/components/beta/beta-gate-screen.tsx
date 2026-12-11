import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { BetaGateContext } from "@/lib/beta-access";

type Props = {
  gate: BetaGateContext;
};

export function BetaGateScreen({ gate }: Props) {
  return (
    <div className="rise mx-auto w-full max-w-lg px-4 py-10 text-center sm:px-5">
      <p className="text-sm font-medium text-accent">Private beta</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Invite-only for new builds</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        You are signed in, but your account is not on the beta allowlist yet. We are opening BizOS in small waves so Bizzie
        and your crew can keep up with quality.
      </p>
      {gate.onWaitlist ? (
        <p className="mt-4 text-sm leading-relaxed text-foreground">
          You are already on the waitlist. Watch your inbox for an invite link.
        </p>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Request access by joining the public waitlist. It takes one email.
        </p>
      )}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {!gate.onWaitlist ? (
          <Button asChild>
            <Link href="/waitlist?source=beta-gate">Join waitlist</Link>
          </Button>
        ) : null}
        {gate.hasBusinesses ? (
          <Button variant="outline" asChild>
            <Link href="/command-center">Open Cmd center</Link>
          </Button>
        ) : (
          <Button variant="outline" asChild>
            <Link href="/">Back home</Link>
          </Button>
        )}
      </div>
    </div>
  );
}