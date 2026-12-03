/** Maps BizOS live templates to Orgo template refs (P15). */

export type OrgoThemeEntry = {
  themeKey: string;
  /** Published lean Orgo template ref; null until ops publishes (see docs/orgo-themes.md). */
  orgoTemplateRef: string | null;
  label: string;
  /** Human note for the lean boot profile we will attach when ref is set. */
  leanProfile?: string;
};

const MAP: Record<string, OrgoThemeEntry> = {
  "content-clipping": {
    themeKey: "content-clipping",
    orgoTemplateRef: null,
    label: "Clipping studio workspace",
    leanProfile: "TBD — edit and source tools",
  },
  "marketplace-local-flip": {
    themeKey: "marketplace-local-flip",
    orgoTemplateRef: null,
    label: "Local flip workspace",
    leanProfile: "TBD — comp and listing tools",
  },
  "marketplace-ship-flip": {
    themeKey: "marketplace-ship-flip",
    orgoTemplateRef: null,
    label: "Ship flip workspace",
    leanProfile: "TBD — freight math tools",
  },
  "liquidation-reseller": {
    themeKey: "liquidation-reseller",
    orgoTemplateRef: null,
    label: "Liquidation resale workspace",
    leanProfile: "TBD — pallet watch tools",
  },
  "amazon-influencer": {
    themeKey: "amazon-influencer",
    orgoTemplateRef: null,
    label: "Amazon creator workspace",
    leanProfile: "TBD — script and disclosure tools",
  },
  "home-services": {
    themeKey: "home-services",
    orgoTemplateRef: null,
    label: "Home services workspace",
    leanProfile: "cnstrct-home-services@lean — minimal agents, fast boot",
  },
  "gov-contract-broker": {
    themeKey: "gov-contract-broker",
    orgoTemplateRef: null,
    label: "Gov contract broker (draft)",
    leanProfile: "TBD after legal review",
  },
  "mobile-detailing": {
    themeKey: "mobile-detailing",
    orgoTemplateRef: null,
    label: "Mobile detailing workspace",
    leanProfile: "cnstrct-mobile-detailing@lean — booking tools only",
  },
  "estate-clearance": {
    themeKey: "estate-clearance",
    orgoTemplateRef: null,
    label: "Estate clearance (placeholder)",
    leanProfile: "TBD when vertical ships",
  },
};

export function orgoThemeForTemplate(templateId: string): OrgoThemeEntry {
  return (
    MAP[templateId] ?? {
      themeKey: templateId,
      orgoTemplateRef: null,
      label: templateId.replaceAll("-", " "),
    }
  );
}

export function orgoTemplateRefForBusiness(templateId: string): string | undefined {
  const ref = orgoThemeForTemplate(templateId).orgoTemplateRef;
  return ref ?? undefined;
}