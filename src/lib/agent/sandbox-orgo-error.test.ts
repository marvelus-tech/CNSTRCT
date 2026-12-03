import assert from "node:assert/strict";
import test from "node:test";

import { lastOrgoShellError } from "./sandbox";

test("lastOrgoShellError extracts the message from terminal output", () => {
  const terminal = `$ echo hi\nOrgo command failed (rate limited). This computer was not switched to the local sandbox.`;
  assert.equal(lastOrgoShellError(terminal), "rate limited");
  assert.equal(lastOrgoShellError(""), null);
});