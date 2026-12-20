import { getBusiness } from "../store";
import { orgoSeedWriteCommand } from "./workspace-seeds-orgo";
import { orgo } from "./orgo";

/** Best-effort Orgo mirror after a shared artifact write. */
export async function mirrorArtifactToOrgo(businessId: string, rel: string, content: string) {
  if (!process.env.ORGO_API_KEY?.trim()) return;
  const business = await getBusiness(businessId);
  const computerId = business?.orgoComputerId;
  if (!computerId) return;
  try {
    const command = orgoSeedWriteCommand(rel, content);
    await orgo.bash(computerId, command);
  } catch (error) {
    console.warn(
      "[business-artifacts] orgo mirror failed",
      error instanceof Error ? error.message : "unknown",
      rel,
    );
  }
}