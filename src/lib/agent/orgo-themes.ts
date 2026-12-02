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
  "home-services": {
    themeKey: "home-services",
    orgoTemplateRef: null,
    label: "Home services workspace",
    leanProfile: "cnstrct-home-services@lean — minimal agents, fast boot",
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