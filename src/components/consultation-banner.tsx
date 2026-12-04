import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  CONSULTATION_BANNER_BODY,
  CONSULTATION_BANNER_CTA,
  CONSULTATION_BANNER_TITLE,
} from "@/lib/consultation-copy";

export function ConsultationBanner() {
  return (
    <div
      className="rise relative z-10 mt-8 rounded border border-border bg-card/40 p-6"
      data-consultation-step="banner"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">Honest next step</p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">{CONSULTATION_BANNER_TITLE}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{CONSULTATION_BANNER_BODY}</p>
      <div className="mt-4">
        <Button asChild>
          <Link href="/consultation?source=banner">{CONSULTATION_BANNER_CTA}</Link>
        </Button>
      </div>
    </div>
  );
}