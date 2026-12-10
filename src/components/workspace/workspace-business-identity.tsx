import type { ReactNode } from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import { BusinessHexMark } from "@/components/business-hex-mark";
import { cn } from "@/lib/utils";

export type WorkspaceBusinessIdentityProps = {
  businessName: string;
  siteHref: string;
  className?: string;
  metaSlot?: ReactNode;
};

const titleId = "workspace-business-title";

export function WorkspaceBusinessIdentity({
  businessName,
  siteHref,
  className,
  metaSlot,
}: WorkspaceBusinessIdentityProps) {
  return (
    <div
      className={cn("workspace-business-identity min-w-0", className)}
      data-testid="workspace-business-identity"
      aria-labelledby={titleId}
    >
      <div className="flex w-full min-w-0 items-center gap-2.5 md:gap-3">
        <BusinessHexMark
          className="workspace-business-identity__hex shrink-0"
          aria-hidden
          shapeClassName="workspace-business-identity__hex-path"
        />
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h1
            id={titleId}
            className="workspace-business-identity__title min-w-0 truncate"
            title={businessName}
          >
            {businessName}
          </h1>
          <Link
            href={siteHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open website"
            data-testid="workspace-business-site-link"
            className="workspace-business-identity__site-link inline-flex shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Globe className="size-[1.05em] shrink-0" aria-hidden />
            <span className="sr-only"> (opens in new tab)</span>
          </Link>
        </div>
      </div>
      {metaSlot ? <div className="workspace-business-identity__meta w-full min-w-0">{metaSlot}</div> : null}
    </div>
  );
}