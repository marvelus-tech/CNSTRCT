/**
 * Shared workspace paths for a business (Pins, notes). Specialists on the same
 * business read/write the same rows in `business_artifacts`, not per-agent /tmp.
 */

export function normalizeBusinessArtifactPath(rel: string): string | null {
  const cleaned = rel.replace(/^\/+/, "").replace(/\\/g, "/");
  if (!cleaned || cleaned.includes("\0") || cleaned.split("/").includes("..")) return null;
  return cleaned;
}

/** Agent-local only; not stored in business_artifacts. */
export function isAgentLocalPath(rel: string) {
  const normalized = normalizeBusinessArtifactPath(rel);
  if (!normalized) return true;
  return normalized === "terminal.log";
}