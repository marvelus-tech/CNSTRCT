/**
 * Live web search for specialists. Tavily when TAVILY_API_KEY is set; otherwise
 * a bounded DuckDuckGo HTML/lite fallback. Never returns fabricated .example rows.
 */

const MAX_RESULTS = 8;
const TIMEOUT_MS = 15_000;
const MAX_OUTPUT = 8_000;

export type WebSearchProvider = "tavily" | "duckduckgo" | "none";

export type WebSearchResult =
  | { ok: true; output: string; provider: WebSearchProvider }
  | { ok: false; error: string; provider: WebSearchProvider };

function clamp(text: string) {
  return text.length > MAX_OUTPUT ? `${text.slice(0, MAX_OUTPUT)}\n…(truncated)` : text;
}

function formatHits(
  hits: { title: string; url: string; snippet: string }[],
  provider: WebSearchProvider,
  query: string,
) {
  if (!hits.length) {
    return {
      ok: true as const,
      output: clamp(`No results for "${query}" (${provider}). Try a shorter or more specific query.`),
      provider,
    };
  }
  const lines = hits.map((hit, index) => `${index + 1}. ${hit.title}\n   ${hit.url}\n   ${hit.snippet}`);
  return { ok: true as const, output: clamp(`Web search (${provider}) for "${query}":\n\n${lines.join("\n\n")}`), provider };
}

async function tavilySearch(query: string): Promise<WebSearchResult> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return { ok: false, error: "TAVILY_API_KEY is not set.", provider: "none" };
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: key,
      query,
      max_results: MAX_RESULTS,
      include_answer: false,
      search_depth: "basic",
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const text = await response.text();
    return { ok: false, error: `Tavily search failed (${response.status}): ${text.slice(0, 200)}`, provider: "tavily" };
  }
  const json = (await response.json()) as {
    results?: { title?: string; url?: string; content?: string }[];
  };
  const hits = (json.results ?? []).map((row) => ({
    title: String(row.title ?? "Untitled"),
    url: String(row.url ?? ""),
    snippet: String(row.content ?? "").replace(/\s+/g, " ").trim().slice(0, 400),
  }));
  return formatHits(hits.filter((hit) => hit.url), "tavily", query);
}

function parseDuckDuckGoHtml(html: string): { title: string; url: string; snippet: string }[] {
  const hits: { title: string; url: string; snippet: string }[] = [];
  const linkRe = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  const snippetRe = /<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi;
  const links: { url: string; title: string }[] = [];
  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(html)) !== null && links.length < MAX_RESULTS) {
    const url = match[1]!.replace(/&amp;/g, "&");
    const title = match[2]!.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (url && title) links.push({ url, title });
  }
  const snippets: string[] = [];
  while ((match = snippetRe.exec(html)) !== null && snippets.length < MAX_RESULTS) {
    snippets.push(match[1]!.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  }
  for (let i = 0; i < links.length; i += 1) {
    hits.push({
      title: links[i]!.title,
      url: links[i]!.url,
      snippet: snippets[i] ?? "",
    });
  }
  return hits;
}

async function duckDuckGoSearch(query: string): Promise<WebSearchResult> {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": "BizOS-web-search/1.0 (+https://cnstrct.com)",
      Accept: "text/html",
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    return { ok: false, error: `DuckDuckGo search failed (${response.status}).`, provider: "duckduckgo" };
  }
  const html = await response.text();
  const hits = parseDuckDuckGoHtml(html);
  return formatHits(hits, "duckduckgo", query);
}

export async function runWebSearch(query: string): Promise<WebSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) return { ok: false, error: "web_search needs a non-empty query.", provider: "none" };
  if (trimmed.length > 500) return { ok: false, error: "Query is too long (max 500 characters).", provider: "none" };

  if (process.env.TAVILY_API_KEY) {
    const tavily = await tavilySearch(trimmed);
    if (tavily.ok) return tavily;
    const fallback = await duckDuckGoSearch(trimmed);
    if (fallback.ok) {
      return {
        ok: true,
        output: clamp(`${tavily.error}\n\nFalling back to DuckDuckGo:\n\n${fallback.output}`),
        provider: "duckduckgo",
      };
    }
    return { ok: false, error: `${tavily.error} DuckDuckGo fallback also failed: ${fallback.error}`, provider: "tavily" };
  }

  return duckDuckGoSearch(trimmed);
}