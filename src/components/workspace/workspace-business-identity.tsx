import { BusinessHexMark } from "@/components/business-hex-mark";

export type WorkspaceBusinessIdentityProps = {
  businessName: string;
};

const titleId = "workspace-business-title";

export function WorkspaceBusinessIdentity({ businessName }: WorkspaceBusinessIdentityProps) {
  return (
    <div
      className="workspace-business-identity mt-3 flex items-center gap-2.5 md:gap-3"
      data-testid="workspace-business-identity"
      aria-labelledby={titleId}
    >
      <BusinessHexMark
        className="workspace-business-identity__hex shrink-0"
        aria-hidden
        shapeClassName="workspace-business-identity__hex-path"
      />
      <h1
        id={titleId}
        className="workspace-business-identity__title min-w-0 truncate"
        title={businessName}
      >
        {businessName}
      </h1>
    </div>
  );
}