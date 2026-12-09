import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GROK_MARK_DISC } from "@/lib/grok-mark-spec";
import { GrokHeroDecal } from "@/components/grok-hero-decal";

test("GrokHeroDecal punches eye holes with authoritative geometry", () => {
  const html = renderToStaticMarkup(createElement(GrokHeroDecal, { size: 64 }));

  assert.match(html, /<mask/);
  assert.match(html, new RegExp(`r="${GROK_MARK_DISC.r}"`));
  assert.match(html, /rotate\(25\.2 20\.845 27\.475\)/);
  assert.match(html, /rotate\(26\.66 40\.555 31\.395\)/);
  assert.match(html, /width="6\.75"/);
  assert.match(html, /width="10\.23"/);
});