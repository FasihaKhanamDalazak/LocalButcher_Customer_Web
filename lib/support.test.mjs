import assert from "node:assert/strict";
import { test } from "node:test";
import { CATEGORIES, needsOrder } from "./support.ts";

test("only account and other questions can skip the order", () => {
  assert.deepEqual(CATEGORIES.map(([v]) => v).filter((v) => !needsOrder(v)), ["account_issue", "other"]);
});
