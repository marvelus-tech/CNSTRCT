import type { Agent } from "../types";
import { writeSandboxFile } from "./sandbox";

export type WorkspaceSeedContext = {
  templateId: string;
  city: string;
  businessName: string;
};

type SeedWriter = (ctx: WorkspaceSeedContext) => { rel: string; content: string }[];

function scoutAgent(agents: Agent[]) {
  return agents.find((agent) => agent.role === "scout");
}

function matcherAgent(agents: Agent[]) {
  return agents.find((agent) => agent.role === "matcher");
}

function writeSeeds(agentId: string, seeds: { rel: string; content: string }[]) {
  for (const seed of seeds) {
    writeSandboxFile(agentId, seed.rel, seed.content);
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
  ],
  "marketplace-local-flip": (ctx) => [
    {
      rel: "notes/saved-searches.md",
      content: `# Saved search ideas near ${ctx.city}\n\n- Radius: start 15–25 km\n- Keywords: couch, dresser, tools, "must go", moving sale\n- Filter: under comps by at least 25%\n`,
    },
    {
      rel: "notes/flip-math.md",
      content: `# Flip math (owner approves every buy)\n\n| Item | Ask | Resale est. | Pickup cost | Margin |\n| --- | --- | --- | --- | --- |\n| | | | fuel + time | |\n`,
    },
    {
      rel: "notes/photo-shot-list.md",
      content: `# Photo shot list (you take these)\n\n- Wide shot in good light\n- Close-up of defects\n- Label or brand plate\n- Honest condition line for the listing\n`,
    },
    {
      rel: "notes/relist-drafts.md",
      content: `# Relist drafts\n\n${ctx.businessName} — matcher drafts land here for approval.\n`,
    },
  ],
  "marketplace-ship-flip": (ctx) => [
    {
      rel: "notes/ship-flip.md",
      content: `# Ship arbitrage worksheet (${ctx.city})\n\n| SKU idea | Buy | Freight | Fees | Landed | Target sell |\n| --- | --- | --- | --- | --- | --- |\n`,
    },
  ],
  "liquidation-reseller": (ctx) => [
    {
      rel: "notes/pallets.md",
      content: `# Pallet watch (${ctx.city})\n\n| Lot | Max bid | Channel | Owner approved |\n| --- | --- | --- | --- |\n`,
    },
  ],
  "amazon-influencer": () => [
    {
      rel: "notes/creator-watch.md",
      content: `# Creator watch\n\n| Product | Carousel gap | Disclosure drafted |\n| --- | --- | --- |\n`,
    },
  ],
  "home-services": (ctx) => [
    {
      rel: "notes/tradies.md",
      content: `# Tradie partners (${ctx.city})\n\n| Trade | Contact | Partnership draft |\n| --- | --- | --- |\n`,
    },
  ],
};

/** Write template starter files to specialist sandboxes (idempotent overwrite). */
export function seedWorkspacePins(ctx: WorkspaceSeedContext, agents: Agent[]): string[] {
  const writer = SEEDS[ctx.templateId];
  if (!writer) return [];
  const seeds = writer(ctx);
  const paths: string[] = [];
  const scout = scoutAgent(agents);
  const matcher = matcherAgent(agents);
  const scoutFiles = seeds.filter((s) => !s.rel.includes("relist"));
  const matcherFiles = seeds.filter((s) => s.rel.includes("relist"));
  if (scout && scoutFiles.length) {
    writeSeeds(scout.id, scoutFiles);
    paths.push(...scoutFiles.map((s) => s.rel));
  }
  if (matcher && matcherFiles.length) {
    writeSeeds(matcher.id, matcherFiles);
    paths.push(...matcherFiles.map((s) => s.rel));
  }
  if (scout && !matcherFiles.length && seeds.length) {
    writeSeeds(scout.id, seeds);
    paths.push(...seeds.map((s) => s.rel));
  }
  return paths;
}