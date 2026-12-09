import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GROK_MARK_DISC, GROK_MARK_EYES } from "@/lib/grok-mark-spec";
import { GrokBotFace } from "@/components/grok-bot-face";

test("GrokBotFace uses authoritative mark geometry", () => {
  const html = renderToStaticMarkup(
    createElement(GrokBotFace, {
      size: 100,
      seed: 0,
      lookBias: "left",
      tone: "gray-dark",
    }),
  );

  assert.match(html, new RegExp(`r="${GROK_MARK_DISC.r}"`));
  assert.match(html, /rotate\(25\.2 20\.845 27\.475\)/);
  assert.match(html, /rotate\(26\.66 40\.555 31\.395\)/);
  assert.match(html, /width="6\.75"/);
  assert.match(html, /width="10\.23"/);
  assert.match(html, /height="21\.93"/);
  assert.match(html, /height="21\.29"/);
  assert.match(html, /data-grok-eye-layout="authoritative-mark"/);
  assert.match(html, /grok-bot-face__eye-slot--left/);
  assert.match(html, /grok-bot-face__eye-slot--right/);
  assert.match(html, /x="17\.47"/);
  assert.match(html, /y="16\.51"/);
  assert.doesNotMatch(html, /<rect[^>]*transform=/);
  assert.equal(GROK_MARK_EYES[0].side, "left");
});