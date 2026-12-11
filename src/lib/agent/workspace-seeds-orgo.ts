import { orgo } from "./orgo";
import type { WorkspaceSeedContext } from "./workspace-seeds";
import { workspaceSeedDefinitions } from "./workspace-seeds";

/** Build a bash one-liner that writes UTF-8 content to a relative path on the Orgo desk. */
export function orgoSeedWriteCommand(rel: string, content: string): string {
  const clean = rel.replace(/^\/+/, "").replace(/'/g, "");
  if (!clean || clean.includes("..")) {
    throw new Error("Invalid seed path for Orgo mirror.");
  }
  const b64 = Buffer.from(content, "utf8").toString("base64");
  const dir = clean.includes("/") ? clean.slice(0, clean.lastIndexOf("/")) : ".";
  return `mkdir -p '${dir}' && echo '${b64}' | base64 -d > '${clean}'`;
}

/** Mirror unique seed files onto the shared business Orgo computer (best-effort). */
export async function mirrorWorkspaceSeedsToOrgoComputer(
  computerId: string,
  ctx: WorkspaceSeedContext,
): Promise<{ mirrored: number; attempted: number }> {
  if (!process.env.ORGO_API_KEY?.trim()) {
    return { mirrored: 0, attempted: 0 };
  }
  const seeds = workspaceSeedDefinitions(ctx);
  const seen = new Set<string>();
  let mirrored = 0;
  let attempted = 0;
  for (const seed of seeds) {
    if (seen.has(seed.rel)) continue;
    seen.add(seed.rel);
    attempted += 1;
    try {
      const command = orgoSeedWriteCommand(seed.rel, seed.content);
      const result = await orgo.bash(computerId, command);
      if ((result.exit_code ?? 1) !== 0) {
        console.warn(
          "[workspace-seeds-orgo] write failed",
          JSON.stringify({ rel: seed.rel, output: (result.output ?? "").slice(0, 180) }),
        );
        continue;
      }
      mirrored += 1;
    } catch (error) {
      console.warn(
        "[workspace-seeds-orgo] bash error",
        error instanceof Error ? error.message : "unknown",
        seed.rel,
      );
    }
  }
  return { mirrored, attempted };
}