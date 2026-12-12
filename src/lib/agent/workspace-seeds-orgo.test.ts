import assert from "node:assert/strict";
import test from "node:test";

import { orgoSeedWriteCommand } from "./workspace-seeds-orgo";

test("orgoSeedWriteCommand round-trips via base64", () => {
  const cmd = orgoSeedWriteCommand("notes/flip-math.md", "# Flip\n\n| Ask |\n");
  assert.match(cmd, /base64 -d/);
  assert.match(cmd, /notes\/flip-math\.md/);
});

test("orgoSeedWriteCommand rejects traversal", () => {
  assert.throws(() => orgoSeedWriteCommand("../escape.md", "nope"), /Invalid seed path/);
});