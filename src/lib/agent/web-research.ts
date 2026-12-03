/**
 * Server-side research fetch. Separate from sandbox planCommand / Orgo bash.
 * Shell still blocks curl; this is the only network read for research tools.
 */

const MAX_BYTES = 512_000;
const MAX_TEXT = 8_000;
const TIMEOUT_MS = 12_000;

export const RESEARCH_HOST_ALLOWLIST = new Set([
  "example.com",
  "www.example.com",
  "en.wikipedia.org",
  "wikipedia.org",
  "www.wikipedia.org",
  "business.gov.au",
  "www.business.gov.au",
  "abs.gov.au",
  "www.abs.gov.au",
  "accc.gov.au",
  "www.accc.gov.au",
  "yellowpages.com.au",
  "www.yellowpages.com.au",
]);

export type ParsedResearchUrl =
  | { ok: true; url: URL; allowlisted: boolean }
  | { ok: false; reason: string };

function isBlockedHostname(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local")) return true;
  if (h === "metadata.google.internal" || h.endsWith(".internal")) return true;
  if (h.includes(":")) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) return true;
  return false;
}

export function researchHostAllowlisted(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (RESEARCH_HOST_ALLOWLIST.has(host)) return true;
  if (host.endsWith(".gov.au") || host.endsWith(".gov")) return true;
  return false;
}

export function parseResearchUrl(raw: string): ParsedResearchUrl {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, reason: "Research needs a public https URL." };
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return { ok: false, reason: "That is not a valid URL." };
  }
  if (url.protocol !== "https:") {
    return { ok: false, reason: "Research only fetches https URLs." };
  }
  if (url.username || url.password) {
    return { ok: false, reason: "URLs with credentials are blocked." };
  }
  if (isBlockedHostname(url.hostname)) {
    return { ok: false, reason: "That host is not allowed for research." };
  }
  return { ok: true, url, allowlisted: researchHostAllowlisted(url.hostname) };
}

/** Off-allowlist (or invalid) URLs wait for owner approval. Allowlisted hosts may run. */
export function researchUrlNeedsApproval(raw: string): boolean {
  const parsed = parseResearchUrl(raw);
  if (!parsed.ok) return true;
  return !parsed.allowlisted;
}

function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export type WebResearchResult =
  | { ok: true; output: string; allowlisted: boolean; finalUrl: string }
  | { ok: false; error: string };

export async function runWebResearch(input: {
  url: string;
  query?: string;
  fetchImpl?: typeof fetch;
}): Promise<WebResearchResult> {
  const parsed = parseResearchUrl(input.url);
  if (!parsed.ok) return { ok: false, error: parsed.reason };

  const fetchImpl = input.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(parsed.url.toString(), {
      method: "GET",
      redirect: "manual",
      headers: { Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Fetch failed";
    return { ok: false, error: `Could not fetch that page (${message}).` };
  }

  if (response.status >= 300 && response.status < 400) {
    return { ok: false, error: "Redirects are blocked on the research path." };
  }
  if (!response.ok) {
    return { ok: false, error: `Page fetch failed (HTTP ${response.status}).` };
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType && !/text\/html|application\/xhtml\+xml|text\/plain/i.test(contentType)) {
    return { ok: false, error: "That URL is not an HTML or text page." };
  }

  const raw = await response.text();
  const sliced = raw.slice(0, MAX_BYTES);
  const text = htmlToText(sliced).slice(0, MAX_TEXT) || "(empty page)";
  const lane = parsed.allowlisted ? "allowlisted" : "owner-approved off-allowlist";
  const focus = input.query?.trim() ? `Focus: ${input.query.trim()}\n` : "";
  const output = [
    `Read ${parsed.url.toString()} (${lane}). This is a page fetch, not a shell command and not a Marketplace post.`,
    focus + text,
  ]
    .filter(Boolean)
    .join("\n");
  return { ok: true, output, allowlisted: parsed.allowlisted, finalUrl: parsed.url.toString() };
}
