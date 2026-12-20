import assert from "node:assert/strict";
import test from "node:test";

const originalFetch = globalThis.fetch;

test("runWebSearch uses Tavily when key is set", async () => {
  process.env.TAVILY_API_KEY = "tvly-test";
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.includes("tavily.com")) {
      assert.equal(init?.method, "POST");
      return new Response(
        JSON.stringify({
          results: [{ title: "Couch listing", url: "https://example.com/couch", content: "Good deal" }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response("<html></html>", { status: 200 });
  };
  const { runWebSearch } = await import("./web-search");
  const result = await runWebSearch("couches melbourne");
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.provider, "tavily");
    assert.match(result.output, /Couch listing/);
    assert.match(result.output, /example\.com\/couch/);
  }
  delete process.env.TAVILY_API_KEY;
  globalThis.fetch = originalFetch;
});

test("runWebSearch falls back to DuckDuckGo without Tavily key", async () => {
  delete process.env.TAVILY_API_KEY;
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes("duckduckgo.com")) {
      return new Response(
        `<a class="result__a" href="https://duck.example/item">Flip find</a>
         <a class="result__snippet">Underpriced sectional</a>`,
        { status: 200 },
      );
    }
    return new Response("not found", { status: 404 });
  };
  const { runWebSearch } = await import("./web-search");
  const result = await runWebSearch("sectional sofa");
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.provider, "duckduckgo");
    assert.match(result.output, /Flip find/);
  }
  globalThis.fetch = originalFetch;
});