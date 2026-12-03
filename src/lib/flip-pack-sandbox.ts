import { readSandboxFile, writeSandboxFile } from "@/lib/agent/sandbox";
import {
  defaultFlipPack,
  FLIP_PACK_REL,
  flipPackJson,
  parseFlipPack,
  type FlipPackSettings,
} from "@/lib/flip-pack";

export function readFlipPackForAgents(
  agents: { id: string; role: string }[],
  cityFallback: string,
): FlipPackSettings | null {
  const scout = agents.find((agent) => agent.role === "scout");
  if (!scout) return null;
  try {
    return parseFlipPack(readSandboxFile(scout.id, FLIP_PACK_REL), cityFallback);
  } catch {
    return defaultFlipPack(cityFallback);
  }
}

export function writeFlipPackForScout(scoutAgentId: string, settings: FlipPackSettings) {
  writeSandboxFile(scoutAgentId, FLIP_PACK_REL, flipPackJson(settings));
}