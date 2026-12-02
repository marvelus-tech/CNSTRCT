import assert from "node:assert/strict";
import test from "node:test";

import {
  TREG_ORG_ID_VALIDATION_MESSAGE,
  validateTregOrgId,
} from "./treg";

test("validateTregOrgId accepts numeric org ids", () => {
  assert.equal(validateTregOrgId("691807"), true);
  assert.equal(validateTregOrgId(" 42 "), true);
});

test("validateTregOrgId rejects slugs and garbage", () => {
  assert.equal(validateTregOrgId("marvelus-sandbox-19chars"), false);
  assert.equal(validateTregOrgId(""), false);
  assert.equal(validateTregOrgId("691807x"), false);
});

test("validation message names numeric id rule", () => {
  assert.match(TREG_ORG_ID_VALIDATION_MESSAGE, /numeric/i);
  assert.match(TREG_ORG_ID_VALIDATION_MESSAGE, /slug/i);
});