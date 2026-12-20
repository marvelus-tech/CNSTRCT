import { readSandboxFile, writeSandboxFile } from "@/lib/agent/sandbox";
import {
  defaultFlipPack,
  FLIP_PACK_REL,
  flipPackJson,
  parseFlipPack,
  type FlipPackSettings,
} from "@/lib/flip-pack";

export async function readFlipPackForAgents(
  agents: { id: string; role: string }[],
  cityFallback: string,
): Promise<FlipPackSettings | null> {
  const scout = agents.find((agent) => agent.role === "scout");
  if (!scout) return null;
  try {
    return parseFlipPack(await readSandboxFile(scout.id, FLIP_PACK_REL), cityFallback);
  } catch {
    return defaultFlipPack(cityFallback);
  }
}

export async function writeFlipPackForScout(scoutAgentId: string, settings: FlipPackSettings) {
  await writeSandboxFile(scoutAgentId, FLIP_PACK_REL, flipPackJson(settings));
}