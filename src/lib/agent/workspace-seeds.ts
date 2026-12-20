import type { Agent } from "../types";
import {
  DEFAULT_FLIP_MIN_MARGIN_PCT,
  DEFAULT_FLIP_RADIUS_KM,
  FLIP_PACK_REL,
  FLIP_PHOTO_CHECKLIST,
  flipPackJson,
  type FlipPackSettings,
} from "../flip-pack";
import { upsertBusinessArtifact } from "../store";
import { writeSandboxFile } from "./sandbox";

export type WorkspaceSeedContext = {
  businessId: string;
  templateId: string;
  city: string;
  businessName: string;
  flipPack?: FlipPackSettings;
};

type SeedWriter = (ctx: WorkspaceSeedContext) => { rel: string; content: string }[];

function scoutAgent(agents: Agent[]) {
  return agents.find((agent) => agent.role === "scout");
}

function matcherAgent(agents: Agent[]) {
  return agents.find((agent) => agent.role === "matcher");
}

async function writeSeeds(businessId: string, agentId: string, seeds: { rel: string; content: string }[]) {
  for (const seed of seeds) {
    await upsertBusinessArtifact(businessId, seed.rel, seed.content);
    await writeSandboxFile(agentId, seed.rel, seed.content);
  }
}

const SEEDS: Record<string, (ctx: WorkspaceSeedContext) => { rel: string; content: string }[]> = {
  "content-clipping": (ctx) => [
    {
      rel: "notes/niche.md",
      content: `# Clip niche (${ctx.city})\n\n- Local sports highlights\n- Creator credit line required on every post\n- Owner approves every publish\n`,
    },
    {
      rel: "notes/clips-queue.md",
      content: `# Clip queue\n\n| Source | Dedupe | Hook idea |\n| --- | --- | --- |\n| (add candidate) | pending | |\n`,
    },
    {
      rel: "notes/edit-briefs.md",
      content: `# Edit briefs\n\n| Clip | Caption angle | QA status |\n| --- | --- | --- |\n| | 9:16 safe | draft |\n`,
    },
  ],
  "marketplace-local-flip": (ctx) => {
    const pack = ctx.flipPack ?? {
      city: ctx.city,
      radiusKm: DEFAULT_FLIP_RADIUS_KM,
      minMarginPct: DEFAULT_FLIP_MIN_MARGIN_PCT,
    };
    const photoLines = FLIP_PHOTO_CHECKLIST.map((line) => `- ${line}`).join("\n");
    return [
    {
      rel: FLIP_PACK_REL,
      content: flipPackJson(pack),
    },
    {
      rel: "notes/saved-searches.md",
      content: `# Saved search ideas near ${pack.city}\n\n- Radius: ${pack.radiusKm} km max\n- Minimum margin: ${pack.minMarginPct}%\n- Keywords: couch, dresser, tools, "must go", moving sale\n`,
    },
    {
      rel: "notes/flip-math.md",
      content: `# Flip math (owner approves every buy)\n\n| Item | Ask | Resale est. | Pickup cost | Margin |\n| --- | --- | --- | --- | --- |\n| | | | fuel + time | target ${pack.minMarginPct}%+ |\n`,
    },
    {
      rel: "notes/photo-shot-list.md",
      content: `# Photo shot list (you take these)\n\n${photoLines}\n`,
    },
    {
      rel: "notes/relist-drafts.md",
      content: `# Relist drafts\n\n${ctx.businessName} — matcher drafts land here for approval.\n`,
    },
  ];
  },
  "marketplace-ship-flip": (ctx) => [
    {
      rel: "notes/ship-flip.md",
      content: `# Ship arbitrage worksheet (${ctx.city})\n\n| SKU idea | Buy | Freight | Fees | Landed | Target sell |\n| --- | --- | --- | --- | --- | --- |\n| Example small appliance | | | | | |\n`,
    },
    {
      rel: "notes/listing-drafts.md",
      content: `# Listing drafts\n\n${ctx.businessName} — shipping-safe titles and bullets for approval.\n`,
    },
  ],
  "liquidation-reseller": (ctx) => [
    {
      rel: "notes/pallets.md",
      content: `# Pallet watch (${ctx.city})\n\n| Lot | Max bid | Channel | Owner approved |\n| --- | --- | --- | --- |\n`,
    },
    {
      rel: "notes/channel-scripts.md",
      content: `# Channel scripts\n\n| Lot | Live script | Listing copy |\n| --- | --- | --- |\n`,
    },
  ],
  "amazon-influencer": () => [
    {
      rel: "notes/creator-watch.md",
      content: `# Creator watch\n\n| Product | Carousel gap | Disclosure drafted |\n| --- | --- | --- |\n`,
    },
    {
      rel: "notes/script-outlines.md",
      content: `# Script outlines\n\n| Product | Hook | Disclosure line |\n| --- | --- | --- |\n`,
    },
  ],
  "home-services": (ctx) => [
    {
      rel: "notes/tradies.md",
      content: `# Tradie partners (${ctx.city})\n\n| Trade | Contact | Partnership draft |\n| --- | --- | --- |\n`,
    },
    {
      rel: "notes/intro-drafts.md",
      content: `# Homeowner intro drafts\n\n| Lead | Service | Intro status |\n| --- | --- | --- |\n`,
    },
  ],
};

const MATCHER_PIN_MARKERS = ["relist", "drafts", "briefs", "scripts", "outlines", "intro"];

function isMatcherPinRel(rel: string) {
  return MATCHER_PIN_MARKERS.some((marker) => rel.includes(marker));
}

/** Template pin markdown/json for one vertical (before agent split). */
export function workspaceSeedDefinitions(ctx: WorkspaceSeedContext): { rel: string; content: string }[] {
  const writer = SEEDS[ctx.templateId];
  if (!writer) return [];
  return writer(ctx);
}

/** Paths that would be written for this template (no I/O). */
export function plannedWorkspaceSeedPaths(ctx: Omit<WorkspaceSeedContext, "businessId">, agents: Agent[]): string[] {
  const seeds = workspaceSeedDefinitions(ctx as WorkspaceSeedContext);
  if (!seeds.length) return [];
  const paths: string[] = [];
  const scout = scoutAgent(agents);
  const matcher = matcherAgent(agents);
  const scoutFiles = seeds.filter((s) => !isMatcherPinRel(s.rel));
  const matcherFiles = seeds.filter((s) => isMatcherPinRel(s.rel));
  if (scout && scoutFiles.length) paths.push(...scoutFiles.map((s) => s.rel));
  if (matcher && matcherFiles.length) paths.push(...matcherFiles.map((s) => s.rel));
  if (scout && !matcherFiles.length && seeds.length) paths.push(...seeds.map((s) => s.rel));
  return paths;
}

/** Write template starter files to the shared business artifact store (idempotent). */
export async function seedWorkspacePins(ctx: WorkspaceSeedContext, agents: Agent[]): Promise<string[]> {
  const seeds = workspaceSeedDefinitions(ctx);
  if (!seeds.length) return [];
  const paths: string[] = [];
  const scout = scoutAgent(agents);
  const matcher = matcherAgent(agents);
  const scoutFiles = seeds.filter((s) => !isMatcherPinRel(s.rel));
  const matcherFiles = seeds.filter((s) => isMatcherPinRel(s.rel));
  if (scout && scoutFiles.length) {
    await writeSeeds(ctx.businessId, scout.id, scoutFiles);
    paths.push(...scoutFiles.map((s) => s.rel));
  }
  if (matcher && matcherFiles.length) {
    await writeSeeds(ctx.businessId, matcher.id, matcherFiles);
    paths.push(...matcherFiles.map((s) => s.rel));
  }
  if (scout && !matcherFiles.length && seeds.length) {
    await writeSeeds(ctx.businessId, scout.id, seeds);
    paths.push(...seeds.map((s) => s.rel));
  }
  return paths;
}